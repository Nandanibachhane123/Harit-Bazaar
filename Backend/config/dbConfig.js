import mongoose from 'mongoose';
// Hq2DUoUx9QUMxWiM
export const connection = async () => {
  try {
    const uri = "mongodb://nikita_vishnoi:Hq2DUoUx9QUMxWiM@cluster0-shard-00-00.m0tat.mongodb.net:27017,cluster0-shard-00-01.m0tat.mongodb.net:27017,cluster0-shard-00-02.m0tat.mongodb.net:27017/?ssl=true&replicaSet=atlas-sk9ndn-shard-0&authSource=admin&appName=Cluster0";
    await mongoose.connect(uri);
    // await mongoose.connect("mongodb+srv://04anasshaikh04:anasshaikh04@cluster0.lzmbh.mongodb.net/test1?retryWrites=true&w=majority&appName=Cluster0");
    console.log("mongodb connected.......")
  } catch (err) {
    console.log(err);
  }
};

connection();