import "dotenv/config";
import { app } from "./app";
import { configDotenv } from "dotenv";

const port = Number(process.env.PORT ?? 3000);

app.listen(port);
console.log(`Server started and running on port ${port}`);

