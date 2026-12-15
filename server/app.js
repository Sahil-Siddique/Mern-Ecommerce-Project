import express from 'express';
import product from './routes/productRoutes.js';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import errorHandleMiddleware from "./middleware/error.js"
import user from './routes/userRoutes.js';
import order from './routes/orderRoutes.js';
import fileUpload from 'express-fileupload'

const app = express();

// cors
app.use(cors({
  origin: process.env.FRONTEND_URL,
  methods: ["GET", "POST", "PUT", "DELETE"],
  credentials: true,
  allowedHeaders: ["Content-Type", "Authorization", "Cache-Control", "Expires", "Pragma"],
}))


// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(fileUpload({
  useTempFiles: true,
  tempFileDir: '/tmp/',
  limits: {
    fileSize: 2 * 1024 * 1024
  }
}));

// Routes
app.use('/api/v1', product);
app.use('/api/v1', user);
app.use('/api/v1', order);


app.use(errorHandleMiddleware)

export default app;