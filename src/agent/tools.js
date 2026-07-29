import { tool } from "@langchain/core/tools";
import {z} from "zod";

//how to make a tool that can be used in the langgraph agent

const multiply = tool(async ({a, b}) => {
 return a * b;
},
{
    name: "multiply",
    description: "Multiplies two numbers together",
    schema: z.object({
        a: z.number().describe("The first number to multiply"),
        b: z.number().describe("The second number to multiply"),
    }),
}
)

const add = tool(async ({a, b}) => {
    return a + b;
},
{
    name: "add",
    description: "Adds two numbers together",
    schema: z.object({
        a: z.number().describe("The first number to add"),
        b: z.number().describe("The second number to add"),
    }),
}
)

const subtract = tool(async ({a, b}) => {
    return a - b;
},
{
    name: "subtract",
    description: "Subtracts the second number from the first number",
    schema: z.object({
        a: z.number().describe("The first number"),
        b: z.number().describe("The second number"),
    }),
}
)
const divide = tool(async ({a, b}) => {
    if (b === 0) {
        throw new Error("Cannot divide by zero");
    }
    return a / b;
},
{
    name: "divide",
    description: "Divides the first number by the second number",
    schema: z.object({
        a: z.number().describe("The first number"),
        b: z.number().describe("The second number"),
    }),
}
)
const calculationTools = [multiply, add, subtract, divide];

export {calculationTools};