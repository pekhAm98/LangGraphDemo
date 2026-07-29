import {calculationTools} from "./src/agent/tools.js";
import {ChatOpenAI} from "@langchain/openai";
import { MessagesAnnotation} from "@langchain/langgraph";
import {
  SystemMessage,
  ToolMessage
} from "@langchain/core/messages";
import { StateGraph, StateSchema, MessagesValue } from "@langchain/langgraph";

const State = new StateSchema({
  messages: MessagesValue,
});


const model = new ChatOpenAI({
  model: "qwen2.5",
  apiKey: process.env.OPENAI_API_KEY ?? "docker",
  configuration: {
    baseURL: "http://localhost:12434/engines/v1",
  },
  temperature: 0,
});

const tools = [...calculationTools];
const  toolsByName = Object.fromEntries(tools.map(tool => [tool.name, tool]));

const llmWithTools=model.bindTools(tools);


// Create NODES

async function llmCall(state){
const result = await llmWithTools.invoke([
    {
        role:"system",
        content:"You are a helpful assistant that can perform calculations on a set of numbers."

    },
    ...state.messages,
]);
return {
    messages: [result],
}
}




async function toolNode(state) {
    const results = [];

    const lastMessage = state.messages[state.messages.length - 1];

    if (!lastMessage) {
        throw new Error("No messages in state");
    }

    if (lastMessage.tool_calls?.length > 0) {
        for (const toolCall of lastMessage.tool_calls) {
            const tool = toolsByName[toolCall.name];

            const observation = await tool.invoke(toolCall.args);

            results.push(
                new ToolMessage({
                    content: observation.toString(),
                    tool_call_id: toolCall.id,
                })
            );
        }
    }

    return {
        messages: results,
    };
}


//consitionally stop the graph if the last message is a tool call and the tool call has been observed
function shouldStop(state){
    const messages = state.messages;
    if(messages.length===0){
        return false;
    }
const lastMessage = state.messages[state.messages.length - 1];
if(lastMessage?.tool_calls?.length>0){
    return "toolNode"

}
return "__end__";
}

const agentBuilder = new StateGraph(State)
    .addNode("llmCall", llmCall)
    .addNode("toolNode", toolNode)
    .addEdge("__start__", "llmCall")
    .addConditionalEdges("llmCall", shouldStop, ["toolNode", "__end__"])
    .addEdge("toolNode", "llmCall")
    .compile();


//Invoke
const messages = [
    {
        role: "user",
        content: "Please multiply 3 and 4, then add 5 to the result."
    }
];
const result = await agentBuilder.invoke({
    messages: messages,
});
console.log("Final Result:", result.messages[result.messages.length - 1].content);   