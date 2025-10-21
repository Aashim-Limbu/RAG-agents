import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { CohereEmbeddings } from "@langchain/cohere";
import { PineconeStore } from "@langchain/pinecone";
import { Pinecone as PineconeClient } from "@pinecone-database/pinecone";

const embeddings = new CohereEmbeddings({
  model: "embed-english-v3.0",
});

const pinecone = new PineconeClient();

const pineconeIndex = pinecone.Index(process.env.PINECONE_INDEX!);

const vectorStore = await PineconeStore.fromExistingIndex(embeddings, {
  pineconeIndex,
  maxConcurrency: 5,
});
const textSplitter = new RecursiveCharacterTextSplitter({
  chunkSize: 500,
  chunkOverlap: 100,
});
export async function indexDocument(filePath: string) {
  const loader = new PDFLoader(filePath, { splitPages: false });
  const doc = await loader.load();
  // splitting text for each loaded page (if any) and convert to documents
  const documents = [] as {
    pageContent: string;
    metadata: Record<string, any>;
  }[];
  for (const page of doc) {
    const pageText = page?.pageContent ?? "";
    const texts = await textSplitter.splitText(pageText);
    const meta = page?.metadata ?? {};
    for (const chunk of texts) {
      documents.push({ pageContent: chunk, metadata: meta });
    }
  }
  // Adding items to vector store.
  await vectorStore.addDocuments(documents);
  console.log("Document Added Successfully 🚀🚀");
}
