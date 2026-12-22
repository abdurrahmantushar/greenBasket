import app from "./app.js";
import { connectDB } from "./config/db.js";
import { env } from "./config/env.js";

await connectDB();

app.listen(env.PORT, () => {
  console.info(`GreenBasket server listening on port ${env.PORT}`);
});
