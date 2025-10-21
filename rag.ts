import { indexDocument } from "./prepare";
const filePath = "./internaldocs.pdf";
indexDocument(filePath).catch((e) => console.log("Error: ", e));
