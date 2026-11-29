import "dotenv/config";

if (!process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET is missing in .env");
}

export const config = {
  port: process.env.PORT || 5000,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: "1d",
  clientUrl: process.env.CLIENT_URL || "http://localhost:5173",
  bcryptRounds: 10,
};