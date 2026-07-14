import express from "express";

export const app = express();

interface Balance {
    [key : string] : number;    // This means Balance can have any number of keys and all are of type number
}

interface User {
    id : string;
    balances: Balance
}

interface Order {
    userId : string;
    price : number;
    quantity : number;
}


export const TICKER = "GOOGLE";

const users : User[] = [{
    id: "1",
    balances:{
        "GOOGLE":10,
        "USD":5000
    }
},
{
    id: "2",
    balances:{
        "GOOGLE":10,
        "USD":5000
    }
}
]


// In memory bids and asks

const bids : Order[] = [];
const asks : Order[] = [];

// Placing a limit order

