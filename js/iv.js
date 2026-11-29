{
  "category": "iv",
  "questions": [
    {
      "id": "v01",
      "drug": "IV: flow rate",
      "kind": "iv",
      "text": "1000 ml of fluid must run over 8 hours. What flow rate in ml per hour do you set?",
      "unit": "ml/hr",
      "expected": 125,
      "input": {
        "mode": "rate",
        "volume": 1000,
        "hours": 8,
        "minutes": 0
      },
      "traps": [],
      "status": "draft"
    },
    {
      "id": "v02",
      "drug": "IV: flow rate with minutes",
      "kind": "iv",
      "text": "500 ml must run over 4 hours 30 minutes. What flow rate in ml per hour do you set? Round to 1 decimal place.",
      "unit": "ml/hr",
      "expected": 111.1,
      "input": {
        "mode": "rate",
        "volume": 500,
        "hours": 4,
        "minutes": 30
      },
      "traps": [
        {
          "value": 116.3,
          "reason": "time-decimal",
          "hint": "30 minutes is 0.5 hour, not 0.3. Divide the minutes by 60: 4 hours 30 minutes = 4.5 hours.",
          "tol": 0.06
        }
      ],
      "status": "draft"
    },
    {
      "id": "v03",
      "drug": "IV: drops per minute",
      "kind": "iv",
      "text": "1000 ml must run over 10 hours. The drop factor is 15 drops per ml. How many drops per minute?",
      "unit": "drops per minute",
      "expected": 25,
      "input": {
        "mode": "drops",
        "volume": 1000,
        "hours": 10,
        "minutes": 0,
        "dropFactor": 15
      },
      "traps": [
        {
          "value": 1500,
          "reason": "time-unit",
          "hint": "The time must be in minutes. 10 hours = 600 minutes, so 1000 × 15 ÷ 600."
        }
      ],
      "status": "draft"
    },
    {
      "id": "v04",
      "drug": "IV: drops per minute, rounded",
      "kind": "iv",
      "text": "1000 ml must run over 8 hours. The drop factor is 20 drops per ml. How many drops per minute? Round to the nearest whole drop.",
      "unit": "drops per minute",
      "expected": 42,
      "input": {
        "mode": "drops",
        "volume": 1000,
        "hours": 8,
        "minutes": 0,
        "dropFactor": 20
      },
      "traps": [
        {
          "value": 2500,
          "reason": "time-unit",
          "hint": "The time must be in minutes. 8 hours = 480 minutes, so 1000 × 20 ÷ 480."
        },
        {
          "value": 41.67,
          "reason": "rounding",
          "hint": "You cannot count part of a drop. 41.67 rounds to 42.",
          "tol": 0.02
        }
      ],
      "status": "draft"
    },
    {
      "id": "v05",
      "drug": "IV: how long",
      "kind": "iv",
      "text": "500 ml is running at 125 ml per hour. How many hours will it take?",
      "unit": "hours",
      "expected": 4,
      "input": {
        "mode": "time",
        "volume": 500,
        "rate": 125
      },
      "traps": [],
      "status": "draft"
    },
    {
      "id": "v06",
      "drug": "IV: how long, decimal hours",
      "kind": "iv",
      "text": "1000 ml is running at 150 ml per hour. How many hours will it take? Give a decimal, rounded to 2 decimal places.",
      "unit": "hours",
      "expected": 6.67,
      "input": {
        "mode": "time",
        "volume": 1000,
        "rate": 150
      },
      "traps": [
        {
          "value": 6.4,
          "reason": "time-decimal",
          "hint": "You may have written 6 hours 40 minutes as 6.40. 40 minutes is 40 ÷ 60 = 0.67 hour."
        }
      ],
      "status": "draft"
    },
    {
      "id": "v07",
      "drug": "Hours to minutes",
      "kind": "unit",
      "text": "Change 6.75 hours to minutes.",
      "unit": "minutes",
      "expected": 405,
      "input": {
        "value": 6.75,
        "from": "hours",
        "to": "minutes"
      },
      "traps": [
        {
          "value": 435,
          "reason": "time-decimal",
          "hint": "The part after the decimal point is part of an hour, not minutes. 0.75 hour = 0.75 × 60 = 45 minutes, so 6.75 hours = 360 + 45 = 405 minutes."
        }
      ],
      "status": "draft"
    },
    {
      "id": "v08",
      "drug": "Hours and minutes to decimal hours",
      "kind": "time",
      "text": "Change 2 hours 20 minutes to hours as a decimal. Round to 2 decimal places.",
      "unit": "hours",
      "expected": 2.33,
      "input": {
        "mode": "toDecimal",
        "hours": 2,
        "minutes": 20
      },
      "traps": [
        {
          "value": 2.2,
          "reason": "time-decimal",
          "hint": "20 minutes is not 0.20 hour. Divide the minutes by 60: 20 ÷ 60 = 0.33."
        }
      ],
      "status": "draft"
    }
  ]
}
