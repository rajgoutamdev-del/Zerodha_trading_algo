console.log("FILE STARTED");

import express from "express";

export const app = express();

app.use(express.json());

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

app.post("/order", (req:any,res:any) => {
    const side: string = req.body.side; // which side bids or asks
    const price: number = req.body.price;   // price willing to pay
    const quantity: number = req.body.quantity;
    const userId: string = req.body.userId;

    const remainingQuantity = fillOrders(side,price,quantity,userId);   // this is a function which fills the order list

    if(remainingQuantity === 0) {
        res.json({
            filledQuantity : quantity
        });
        return;
    }

    if(side === "bid") {
        bids.push({
            userId,
            price,
            quantity: remainingQuantity
        });
        bids.sort((a,b) => a.price < b.price ? 1 : -1);
    }
    else {
        asks.push({
            userId,
            price,
            quantity : remainingQuantity
        });
        asks.sort((a,b) => a.price < b.price ? -1 : 1);
    }

    res.json ({
        filledQuantity: quantity - remainingQuantity
    });
})


app.get("/depth", (req:any, res:any) => {
    const depth: {
        [price:string]: {
            type: "bid" | "ask",
            quantity : number
        }
    }= {};

    for(let i = 0;i < bids.length ; i++) {
        if(!depth[bids[i].price]) {
            depth[bids[i].price] = {
                quantity: bids[i].quantity,
                type: "bid"
            };
        }
        else {
            depth[bids[i].price].quantity += bids[i].quantity;
        }
    }

    for(let i = 0;i < asks.length ; i++) {
        if(!depth[asks[i].price]) {
            depth[asks[i].price] = {
                quantity : asks[i].quantity,
                type : "ask"
            };
        }
        else {
            depth[asks[i].price].quantity += asks[i].quantity;
        }
    }

    res.json ({
        depth
    })

})


app.get("/balance/:userId", (req,res) => {
    const userId = req.params.userId;
    const user = users.find(x => x.id === userId);
    if(!user) {
        return res.json ({
            USD: 0,
            [TICKER]:0
        })
    }
    res.json({
        balance: user.balances
    });
})

function flipBalance(userId1: string,userId2: string,quantity:number,price:number) {
    let user1 = users.find(x => x.id === userId1);
    let user2 = users.find(x => x.id === userId2);

    if(!user1 || !user2) return;

    user1.balances[TICKER] -= quantity;
    user2.balances[TICKER] += quantity;
    user1.balances["USD"] += quantity * price;
    user2.balances["USD"] -= quantity * price;
}

function fillOrders(side: string, price: number, quantity: number, userId: string) : number {
    let remainingQuantity = quantity;

    if(side === "bid") {
        for(let i = asks.length-1 ; i>= 0 ; i--) {
            if(asks[i].price > price) {
                continue;
            }

            if(asks[i].quantity > remainingQuantity) {
                asks[i].quantity -= remainingQuantity;
                flipBalance(asks[i].userId,userId,remainingQuantity,asks[i].price);
                return 0;
            }
            else {
                remainingQuantity -= asks[i].quantity;
                flipBalance(asks[i].userId,userId,asks[i].quantity,asks[i].price);
                asks.pop();
            }
        }
    }
    else {
        for(let i = bids.length - 1;i >= 0 ; i--) {
            if(bids[i].price > price) continue;

            if(bids[i].quantity > remainingQuantity) {
                bids[i].quantity -= remainingQuantity;
                flipBalance(bids[i].userId,userId,remainingQuantity,bids[i].price);
                return 0;
            }
            else {
                remainingQuantity -= bids[i].quantity;
                flipBalance(bids[i].userId,userId,bids[i].quantity,bids[i].price);
                bids.pop();
            }
        }
    }


    return remainingQuantity;
}


const PORT = 3000;

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});