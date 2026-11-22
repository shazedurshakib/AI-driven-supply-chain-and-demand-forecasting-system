import pandas as pd
from prophet import Prophet
import random

def generate_forecast():
    
    dates = pd.date_range(start='2025-01-01', end='2026-10-01', freq='D')
    sales = [100 + random.randint(-20, 50) + (i * 0.5) for i in range(len(dates))]
    
    df = pd.DataFrame({'ds': dates, 'y': sales})

    
    model = Prophet(yearly_seasonality=True, weekly_seasonality=True, daily_seasonality=False)
    model.fit(df)

    
    future = model.make_future_dataframe(periods=90)

    
    forecast = model.predict(future)

    
    forecast_result = forecast[['ds', 'yhat', 'yhat_lower', 'yhat_upper']].tail(90)

    
    result_list = []
    for index, row in forecast_result.iterrows():
        result_list.append({
            "date": row['ds'].strftime('%Y-%m-%d'),
            "predicted_demand": round(row['yhat'], 2),
            "lower_bound": round(row['yhat_lower'], 2),
            "upper_bound": round(row['yhat_upper'], 2)
        })

    return result_list