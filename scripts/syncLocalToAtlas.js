import dns from "dns";
import dotenv from "dotenv";
import mongoose from "mongoose";

dotenv.config({ path: "./.env" });

// Helps resolve mongodb+srv SRV records on Windows networks where local DNS blocks SRV
dns.setServers(["8.8.8.8", "1.1.1.1"]);

const LOCAL_URI = process.env.LOCAL_MONGO_URI || "mongodb://localhost:27017/farm";
const ATLAS_URI = process.env.ATLAS_MONGO_URI;

const SHARED_COLLECTIONS = [
  { name: "advisoryrules", keyField: "_id" },
  { name: "generalcroptasks", keyField: "_id" },
  { name: "plantdiseaseadvisories", keyField: "diseaseKey" },
  { name: "cropdecisionrules", keyField: "_id" },
  { name: "communityposts", keyField: "_id" },
];

async function sync() {
  if (!ATLAS_URI) {
    console.error(
      "Missing ATLAS_MONGO_URI. Run with:\n  $env:ATLAS_MONGO_URI=\"your_atlas_uri\"; node scripts/syncLocalToAtlas.js"
    );
    process.exit(1);
  }

  const localConn = await mongoose.createConnection(LOCAL_URI).asPromise();
  const atlasConn = await mongoose.createConnection(ATLAS_URI).asPromise();

  try {
    console.log("Connected to Local DB:", localConn.db.databaseName);
    console.log("Connected to Atlas DB:", atlasConn.db.databaseName);

    for (const { name: colName, keyField } of SHARED_COLLECTIONS) {
      const docs = await localConn.db.collection(colName).find({}).toArray();
      if (docs.length === 0) {
        console.log(`- ${colName}: 0 local docs, skipped`);
        continue;
      }

      const ops = docs.map((doc) => {
        if (keyField !== "_id" && doc[keyField] !== undefined) {
          const { _id, ...rest } = doc;
          return {
            updateOne: {
              filter: { [keyField]: doc[keyField] },
              update: { $set: rest, $setOnInsert: { _id } },
              upsert: true,
            },
          };
        }
        return {
          replaceOne: {
            filter: { _id: doc._id },
            replacement: doc,
            upsert: true,
          },
        };
      });

      const result = await atlasConn.db.collection(colName).bulkWrite(ops);
      console.log(
        `- ${colName}: synced ${docs.length} docs (upserted: ${result.upsertedCount}, modified: ${result.modifiedCount})`
      );
    }

    console.log("Sync complete!");
  } finally {
    await localConn.close();
    await atlasConn.close();
  }
}

sync().catch((err) => {
  console.error("Sync failed:", err.message);
  process.exit(1);
});
