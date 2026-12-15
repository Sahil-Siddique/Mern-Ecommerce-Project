import mongoose from 'mongoose'

export const connectDB = () => {
  mongoose
    .connect(process.env.MONGO_URL)
    .then((data) => console.log('Connected to MongoDB ', data.connection.host))
    .catch((err) => console.error('Error connecting to MongoDB:', err))
}


// import mongoose from 'mongoose';

// export const connectDB = async () => {
//   try {
//     const connection = await mongoose.connect(
//       process.env.MONGO_URL
//     );

//     console.log(
//       `Connected to MongoDB: ${connection.connection.host}`
//     );

//     return connection;

//   } catch (error) {
//     console.error("MongoDB connection failed:", error.message);
//     throw error;
//   }
// };
