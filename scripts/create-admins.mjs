
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import readline from "readline/promises";
import { stdin, stdout } from "process";
import nextEnv from "@next/env";

import Admin from "../models/Admin.js";

const { loadEnvConfig } = nextEnv;

loadEnvConfig(process.cwd());

// Ask for normal text input.
async function askQuestion(question) {
  const rl = readline.createInterface({
    input: stdin,
    output: stdout,
  });

  try {
    return (await rl.question(question)).trim();
  } finally {
    rl.close();
  }
}

// Ask for password without displaying the characters.
async function askPassword(question) {
  if (!stdin.isTTY) {
    throw new Error("Please run this script in a terminal.");
  }

  return new Promise((resolve, reject) => {
    let password = "";

    stdout.write(question);

    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding("utf8");

    function cleanup() {
      stdin.removeListener("data", handleInput);
      stdin.setRawMode(false);
      stdout.write("\n");
    }

    function handleInput(char) {
      if (char === "\u0003") {
        cleanup();
        reject(new Error("Operation cancelled."));
        return;
      }

      if (char === "\r" || char === "\n") {
        cleanup();
        resolve(password);
        return;
      }

      if (char === "\u007f" || char === "\b") {
        password = password.slice(0, -1);
        return;
      }

      if (char >= " " && char <= "~") {
        password += char;
      }
    }

    stdin.on("data", handleInput);
  });
}

// Create an administrator account.
async function createAdmin(name, email, password) {
  const normalizedEmail = email.toLowerCase().trim();

  const existingAdmin = await Admin.findOne({
    email: normalizedEmail,
  });

  if (existingAdmin) {
    console.log(`Admin ${normalizedEmail} already exists. Skipping.`);
    return;
  }

  const passwordHash = await bcrypt.hash(password, 12);

  await Admin.create({
    name: name.trim(),
    email: normalizedEmail,
    passwordHash,
    role: "ADMIN",
    isActive: true,
  });

  console.log(`Administrator ${name} created successfully.`);
}

// Main function.
async function main() {
  try {
    const mongoURI = process.env.MONGODB_URI;

    if (!mongoURI) {
      throw new Error("MONGODB_URI is missing from .env.local");
    }

    console.log("\nConnecting to MongoDB...");

    await mongoose.connect(mongoURI);

    console.log("MongoDB connected successfully!\n");
    console.log("==================================");
    console.log(" CLOVER BENCH TRACKER");
    console.log(" Administrator Account Setup");
    console.log("==================================\n");

    // First administrator.
    console.log("FIRST ADMINISTRATOR");

    const name1 = await askQuestion("Enter admin name: ");
    const email1 = await askQuestion("Enter admin email: ");
    const password1 = await askPassword("Enter admin password: ");

    // Second administrator.
    console.log("\nSECOND ADMINISTRATOR");

    const name2 = await askQuestion("Enter admin name: ");
    const email2 = await askQuestion("Enter admin email: ");
    const password2 = await askPassword("Enter admin password: ");

    // Validate input.
    if (
      !name1 ||
      !name2 ||
      !email1 ||
      !email2 ||
      !password1 ||
      !password2
    ) {
      throw new Error("All administrator details are required.");
    }

    if (
      email1.toLowerCase() === email2.toLowerCase()
    ) {
      throw new Error("Both administrators must have different emails.");
    }

    if (password1.length < 8 || password2.length < 8) {
      throw new Error("Passwords must contain at least 8 characters.");
    }

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email1) ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email2)
    ) {
      throw new Error("Please enter valid email addresses.");
    }

    // Save both administrators.
    console.log("\nCreating administrator accounts...\n");

    await createAdmin(name1, email1, password1);
    await createAdmin(name2, email2, password2);

    console.log("\n==================================");
    console.log("Administrator setup completed!");
    console.log("==================================");
  } catch (error) {
    console.error("\nSetup failed:", error.message);
    process.exitCode = 1;
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
}

main();
