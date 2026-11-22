import requests
from datetime import datetime, timedelta

# API URL
URL = "http://127.0.0.1:8000/api/sales"

# গত ১৫ দিনের ডেটা তৈরি করা
products = ["Laptop", "Mouse", "Keyboard", "Monitor"]
quantities = [10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80]

for i in range(15):
    # ১৪ দিন আগে থেকে আজ পর্যন্ত ডেটা
    date_str = (datetime.utcnow() - timedelta(days=14-i)).isoformat()
    
    data = {
        "product_name": products[i % 4],
        "quantity": quantities[i],
        "price": 500 + i * 10,
        "date": date_str  # কাস্টম ডেট
    }
    
    response = requests.post(URL, json=data)
    print(f"Day {i+1}: {response.status_code} - {response.text}")

print("Data seeding complete!")