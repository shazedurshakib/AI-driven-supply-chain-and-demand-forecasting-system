from fastapi import FastAPI, Depends, HTTPException, UploadFile, File, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from pydantic import BaseModel
from sqlalchemy import create_engine, Column, Integer, String, Float, DateTime
from sqlalchemy.orm import declarative_base, sessionmaker, Session
from datetime import datetime, timedelta
from passlib.context import CryptContext
from jose import JWTError, jwt
import pandas as pd
from prophet import Prophet
import io
import os
from google import genai

# ==========================================
# 1. Database & Security Setup
# ==========================================
# 🚨 ডেটাবেস লিংক
SQLALCHEMY_DATABASE_URL = os.getenv("DATABASE_URL", "তোমার_নিয়ন_লিংক_এখানে_ডিফল্ট_হিসেবে_রাখতে_পারো")

# 🚨 ডেটাবেস কানেকশন ড্রপ ঠেকানোর জন্য pool_pre_ping এবং pool_recycle যোগ করা হলো
engine = create_engine(
    SQLALCHEMY_DATABASE_URL, 
    pool_pre_ping=True, 
    pool_recycle=300
) 
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

SECRET_KEY = "your-super-secret-key-change-this-in-production"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="api/login")

# ==========================================
# 2. AI Setup (Gemini Cloud AI)
# ==========================================
# 🚨 এখানে তোমার আসল Gemini API Key বসাও
GEMINI_API_KEY = os.getenvAQ.Ab8RN6LA7-WPhhgiggC69AFyJzJ8mBp1W5tiz3dq1aWjFJ1Ecg
# 🚨 v1beta বাদ দেওয়া হলো, ডিফল্ট v1 ব্যবহার করবে
client = genai.Client(api_key=GEMINI_API_KEY)

# ==========================================
# 3. Database Models
# ==========================================
class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String)
    email = Column(String, unique=True, index=True)
    hashed_password = Column(String)

class Sale(Base):
    __tablename__ = "sales"
    id = Column(Integer, primary_key=True, index=True)
    product_name = Column(String, index=True)
    quantity = Column(Integer)
    price = Column(Float)
    date = Column(DateTime, default=datetime.utcnow)

# ডেটাবেসে টেবিল তৈরি করা
Base.metadata.create_all(bind=engine)

# ==========================================
# 4. Pydantic Schemas
# ==========================================
class UserCreate(BaseModel):
    name: str
    email: str
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str

class SaleCreate(BaseModel):
    product_name: str
    quantity: int
    price: float
    date: datetime = None

class ChatRequest(BaseModel):
    message: str

app = FastAPI(title="ForecastAI Backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# ==========================================
# 5. Auth Utility Functions
# ==========================================
def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password):
    return pwd_context.hash(password)

def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email: str = payload.get("sub")
        if email is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception
    user = db.query(User).filter(User.email == email).first()
    if user is None:
        raise credentials_exception
    return user

# ==========================================
# 6. Auth Routes
# ==========================================
@app.post("/api/register")
def register(user: UserCreate, db: Session = Depends(get_db)):
    db_user = db.query(User).filter(User.email == user.email).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    hashed_password = get_password_hash(user.password)
    new_user = User(name=user.name, email=user.email, hashed_password=hashed_password)
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return {"message": "User created successfully"}

@app.post("/api/login", response_model=Token)
def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == form_data.username).first()
    if not user or not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    access_token = create_access_token(data={"sub": user.email})
    return {"access_token": access_token, "token_type": "bearer"}

@app.get("/api/me")
def read_users_me(current_user: User = Depends(get_current_user)):
    return {"name": current_user.name, "email": current_user.email}

# ==========================================
# 7. Protected Routes 
# ==========================================
@app.get("/api/sales")
def get_sales(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    sales = db.query(Sale).all()
    return {"sales": sales}

@app.post("/api/sales")
def add_sale(sale: SaleCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    new_sale = Sale(product_name=sale.product_name, quantity=sale.quantity, price=sale.price, date=sale.date if sale.date else datetime.utcnow())
    db.add(new_sale)
    db.commit()
    db.refresh(new_sale)
    return {"message": "Sale added successfully", "data": new_sale}

@app.get("/api/forecast")
def get_forecast(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    sales_data = db.query(Sale).all()
    if not sales_data:
        raise HTTPException(status_code=400, detail="No data found in database!")
        
    df = pd.DataFrame([{'ds': sale.date, 'y': sale.quantity} for sale in sales_data])
    df = df.sort_values(by='ds').reset_index(drop=True)
    if len(df) < 2:
        raise HTTPException(status_code=400, detail="At least 2 data points are required.")

    m = Prophet(yearly_seasonality=True, weekly_seasonality=True)
    m.fit(df)
    future = m.make_future_dataframe(periods=30)
    forecast = m.predict(future)
    result = forecast[['ds', 'yhat', 'yhat_lower', 'yhat_upper']].tail(30)
    
    output = []
    for _, row in result.iterrows():
        output.append({
            "date": row['ds'].strftime('%Y-%m-%d'),
            "predicted_demand": max(0, round(row['yhat'], 2)),
            "lower_bound": max(0, round(row['yhat_lower'], 2)),
            "upper_bound": max(0, round(row['yhat_upper'], 2))
        })
    return {"forecast": output}

@app.post("/api/upload-sales")
async def upload_sales_csv(file: UploadFile = File(...), db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    if not file.filename.endswith('.csv'):
        raise HTTPException(status_code=400, detail="Only .csv files are allowed.")
    try:
        contents = await file.read()
        df = pd.read_csv(io.StringIO(contents.decode('utf-8')))
        required_columns = ['product_name', 'quantity', 'price', 'date']
        if not all(col in df.columns for col in required_columns):
            raise HTTPException(status_code=400, detail=f"CSV must contain: {required_columns}")

        sales_to_add = []
        for _, row in df.iterrows():
            new_sale = Sale(
                product_name=row['product_name'], quantity=int(row['quantity']),
                price=float(row['price']), date=pd.to_datetime(row['date']).to_pydatetime()
            )
            sales_to_add.append(new_sale)
        db.bulk_save_objects(sales_to_add)
        db.commit()
        return {"message": f"Successfully uploaded {len(sales_to_add)} records!"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error: {str(e)}")

# ==========================================
# 8. Chatbot Endpoint (Gemini Cloud AI)
# ==========================================
@app.post("/api/chat")
def chat_with_ai(request: ChatRequest, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    total_sales = db.query(Sale).count()
    total_quantity = sum([sale.quantity for sale in db.query(Sale).all()])
    
    prompt = f"""
    You are an intelligent AI Supply Chain Assistant for ForecastAI. 
    Context: There are {total_sales} sales records and {total_quantity} items sold.
    User asks: "{request.message}"
    Answer clearly and concisely.
    """

    try:
        # 🚨 মডেলের নাম gemini-2.0-flash করা হলো
        response = client.models.generate_content(
            model='gemini-2.0-flash', 
            contents=prompt,
        )
        return {"reply": response.text}
    except Exception as e:
        print("\n=== CHATBOT ERROR ===")
        print(str(e))
        print("=====================\n")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/")
def read_root():
    return {"message": "ForecastAI Backend is deployed!"}