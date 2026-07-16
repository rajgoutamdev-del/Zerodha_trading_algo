# Simple In-Memory Trading Engine

A minimal stock exchange matching engine built using **Node.js**, **Express**, and **TypeScript**.

This project demonstrates how a basic exchange works by allowing users to place **bid (buy)** and **ask (sell)** limit orders, automatically matching compatible orders and updating user balances.

> **Note:** This project is intentionally simplified for learning purposes and is **not production ready**.

---

# Features

- Place Buy (Bid) Limit Orders
- Place Sell (Ask) Limit Orders
- Automatic Order Matching
- In-Memory Order Book
- Order Depth API
- User Balance API
- Balance Updates After Trades

---

# Tech Stack

- Node.js
- Express.js
- TypeScript

---

# Project Structure

```
.
├── app.ts
├── package.json
├── tsconfig.json
└── README.md
```

---

# Initial Users

The application starts with two predefined users.

| User ID | GOOGLE | USD |
|----------|---------|-----|
| 1 | 10 | 5000 |
| 2 | 10 | 5000 |

---

# Supported Asset

Currently only one asset is supported.

```
GOOGLE
```

The ticker is stored as

```ts
export const TICKER = "GOOGLE";
```

---

# APIs

## 1. Place Order

**POST**

```
/order
```

### Request Body

```json
{
    "side":"bid",
    "price":100,
    "quantity":5,
    "userId":"1"
}
```

### Parameters

| Field | Description |
|--------|-------------|
| side | "bid" or "ask" |
| price | Limit price |
| quantity | Quantity to trade |
| userId | User placing the order |

### Response

```json
{
    "filledQuantity":3
}
```

If the order cannot be completely matched, the remaining quantity is automatically added to the order book.

---

## 2. Market Depth

**GET**

```
/depth
```

Returns the aggregated order book.

Example:

```json
{
    "depth":{
        "100":{
            "type":"bid",
            "quantity":12
        },
        "102":{
            "type":"ask",
            "quantity":8
        }
    }
}
```

Orders at the same price level are aggregated together.

---

## 3. User Balance

**GET**

```
/balance/:userId
```

Example

```
/balance/1
```

Response

```json
{
    "balance":{
        "GOOGLE":7,
        "USD":5300
    }
}
```

If the user does not exist

```json
{
    "USD":0,
    "GOOGLE":0
}
```

---

# Order Matching Logic

## Bid Order

A bid (buy) order is matched against existing ask (sell) orders.

The trade executes when

```
Ask Price <= Bid Price
```

Example

Buyer places

```
Bid
Price = 105
```

Existing Ask

```
Price = 100
```

Trade occurs at

```
100
```

(the seller's price)

---

## Ask Order

An ask (sell) order is matched against existing bid (buy) orders.

The trade executes when

```
Bid Price >= Ask Price
```

---

# Balance Updates

Whenever a trade happens

Seller

```
GOOGLE -= Quantity

USD += Quantity × Price
```

Buyer

```
GOOGLE += Quantity

USD -= Quantity × Price
```

---

# Order Book

The project maintains two in-memory order books.

```
bids[]
asks[]
```

### Bid Orders

Stored in descending order of price.

Highest bid first.

Example

```
110

108

106

101
```

---

### Ask Orders

Stored in ascending order of price.

Lowest ask first.

Example

```
100

102

104

110
```

---

# Market Depth

The depth endpoint aggregates quantities at the same price.

Instead of

```
100 -> 5

100 -> 3

100 -> 2
```

It returns

```
100 -> 10
```

---

# Assumptions

This implementation intentionally makes several simplifying assumptions.

## 1. Single Stock

Only one stock (`GOOGLE`) is supported.

---

## 2. In-Memory Storage

All users, balances, bids, and asks are stored in memory.

Restarting the server resets all data.

---

## 3. No Database

No persistent storage is used.

---

## 4. No Authentication

User IDs are directly supplied in the request body.

There is no login or authorization.

---

## 5. No Balance Validation

The engine assumes users always have sufficient balance.

Examples:

- Buyers always have enough USD.
- Sellers always own enough GOOGLE shares.

No validation is performed before placing an order.

---

## 6. No Order Cancellation

Once an unmatched order enters the order book, it cannot be cancelled.

---

## 7. Limit Orders Only

Only limit orders are supported.

There is no concept of:

- Market Orders
- Stop Loss Orders
- IOC Orders
- GTT Orders

---

## 8. Immediate Matching

Whenever an order is placed, matching starts immediately.

Any unmatched quantity is stored in the order book.

---

## 9. No Partial Balance Reservation

Funds are not reserved when an order is placed.

Balances change only after a successful trade.

---

## 10. Price-Time Priority Not Implemented

Orders are sorted only by price.

If multiple orders exist at the same price, time priority is not explicitly maintained.

---

## 11. Trade Price

Trades execute at the existing order's price (maker price), not the incoming order's price.

---

## 12. No Validation

The application assumes request bodies are valid.

No validation exists for

- negative quantity
- negative price
- invalid side
- invalid userId
- missing fields

---

## 13. No Transaction Safety

Since everything is stored in memory, there is no rollback or transactional integrity.

---

## 14. No Concurrency Handling

Multiple simultaneous requests may lead to inconsistent state because there is no locking or synchronization.

---

## 15. Single Process

The matching engine is designed for a single server instance.

Running multiple instances would result in separate order books.

---

# Future Improvements

- Database support (PostgreSQL/MongoDB)
- Authentication & Authorization
- Input Validation
- Balance Reservation
- Order Cancellation
- Market Orders
- Price-Time Priority
- WebSocket for Live Market Data
- Persistent Order Book
- Multiple Stocks
- Trade History
- Order History
- Transaction Management
- Unit Tests
- Docker Support
- Rate Limiting

---

# Learning Objectives

This project demonstrates:

- Building a basic exchange matching engine
- Order book management
- Limit order matching
- Trade execution
- Balance settlement
- Express API development
- TypeScript interfaces
- In-memory data structures

---

# Disclaimer

This project is built for educational purposes to understand how a simple exchange matching engine works. It omits many important concepts required in production-grade trading systems, including authentication, persistence, concurrency control, fault tolerance, and regulatory compliance.