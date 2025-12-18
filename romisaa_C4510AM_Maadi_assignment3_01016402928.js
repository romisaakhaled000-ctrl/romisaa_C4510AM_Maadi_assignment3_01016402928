import fs from "node:fs"

//1. Use a readable stream to read a file in chunks and log each chunk.
const readableStream=fs.createReadStream("big.txt", {encoding:"utf-8"})
readableStream.on("open",(fd)=>{
    console.log( "file is opened",fd)
})
readableStream.on("ready",()=>{
    console.log("file is ready")
})
readableStream.on("data",(chunk)=>{
    console.log("chunk recived",chunk)
})
readableStream.on("end",()=>{
    console.log("file is ended")
})
readableStream.on("close",()=>{
    console.log("file is closed ")
})

//2. Use readable and writable streams to copy content from one file to another.
const readablestream=fs.createReadStream("source.txt",)
const writableStream=fs.createWriteStream("dest.txt")
readablestream.pipe(writableStream);
writableStream.on('finish',()=>{
    console.log('copy done')
})

//3. Create a pipeline that reads a file, compresses it, and writes it to another file.
import zlib from "node:zlib";

const readStream = fs.createReadStream("data.txt");
const writeStream = fs.createWriteStream("data.txt.gz");

const gzip = zlib.createGzip();

readStream
  .pipe(gzip)
  .pipe(writeStream)
  .on("finish", () => {
    console.log("File compressed successfully");
  });

  //part2//1. Create an API that adds a new user to your users stored in a JSON file.
import http from "node:http";

let  USER_FILE = "./users.json";

let  server = http.createServer((req, res) => {

  if (req.method === "POST" && req.url === "/user") {
    let body = "";

    req.on("data", chunk => {
      body += chunk.toString();
    });

    req.on("end", () => {
      try {
        const {id, name, age,email } = JSON.parse(body);

        if (!id||!name || !age ||!email) {
          res.writeHead(400, { "Content-Type": "application/json" });
          return res.end(JSON.stringify({ message: "Name and email are required" }));
        }

        // Read users from file
        const fileData = fs.readFileSync(USERS_FILE, "utf-8");
        const usersFromFile = JSON.parse(fileData);

        // Check email
        const emailExists = usersFromFile.find(u => u.email === email);
        if (emailExists) {
          res.writeHead(409, { "Content-Type": "application/json" });
          return res.end(JSON.stringify({ message: "Email already exists" }));
        }

        // Create user
        const newUser = {
        id: Date.now(),
         name,
          age,
          email
        };

        usersFromFile.push(newUser);

        // Save to file
        fs.writeFileSync(
          USERS_FILE,
          JSON.stringify(usersFromFile, null, 2)
        );

        res.writeHead(201, { "Content-Type": "application/json" });
        res.end(JSON.stringify({
          message: "User added successfully",
         
        }));

      } catch (err) {
        res.writeHead(400, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ message: "Invalid JSON format" }));
      }
    });

  } else {
    res.writeHead(404, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ message: "Route not found" }));
  }
});

server.listen(2000, () => {
  console.log("Server running on port 3000");
});
 

//2-Create an API that updates an existing user's name, age, or email by their ID. The user ID should be retrieved from the URL (1 Grade)

import { URL } from "node:url";


const server1 = http.createServer((req, res) => {
  const parsedUrl = new URL(req.url, `http://${req.headers.host}`);
  const parts = parsedUrl.pathname.split("/").filter(Boolean);

  // PATCH 
  if (req.method === "PATCH" && parts[0] === "user" && parts[1]) {
    const id = Number(parts[1]);
    if (!id) {
      res.writeHead(400, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ message: "Invalid user ID" }));
      return;
    }

    let body = "";
    req.on("data", chunk => body += chunk);
    req.on("end", () => {
      try {
        const { name, age, email } = JSON.parse(body);
        const users = JSON.parse(fs.readFileSync(USERS_FILE, "utf-8"));

        const user = users.find(u => u.id === id);
        if (!user) {
          res.writeHead(404, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ message: "User not found" }));
          return;
        }
//update
        if (name !== undefined) user.name = name;
        if (age !== undefined) user.age = age;
        if (email !== undefined) user.email = email;

        fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));

        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ message: "User updated successfully", user }));

      } catch {
        res.writeHead(400, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ message: "Invalid JSON format" }));
      }
    });

  } else {
    res.writeHead(404, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ message: "Route not found" }));
  }
});
server1.listen(3000, () => console.log("Server running on port 3000"));

//3. Create an API that deletes a User by ID. The user id should be retrieved from the URL (1 Grade)

const server4 = http.createServer((req, res) => {
  const parsedUrl = new URL(req.url, `http://${req.headers.host}`);
  const pathParts = parsedUrl.pathname.split("/").filter(Boolean);

  
  if (req.method === "DELETE" && pathParts[0] === "user" && pathParts[1]) {
    const id = Number(pathParts[1]);


    if (!id) {
      res.writeHead(400, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ message: "Invalid user ID" }));
      return;
    }

    try {
      const users = JSON.parse(fs.readFileSync(USERS_FILE, "utf-8"));
      const userIndex = users.findIndex(u => u.id === id);

      if (userIndex === -1) {
        res.writeHead(404, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ message: "User not found" }));
        return;
      }

      // Remove the user
      const deletedUser = users.splice(userIndex, 1)[0];

      // Write updated array back to file
      fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));

      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ message: "User deleted successfully", user: deletedUser }));

    } catch (err) {
      res.writeHead(500, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ message: "Failed to delete user" }));
    }

  } else {
    res.writeHead(404, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ message: "Route not found" }));
  }
});
server4.listen(4000, () => console.log("Server running on port 3000"));

//4. Create an API that gets all users from the JSON file. (1 Grade)
let  USERS_FILE = "./users.json";


const server2 = http.createServer((req, res) => {

  if (req.method === "GET" && req.url === "/user") {
    try {
      const users = JSON.parse(fs.readFileSync(USERS_FILE, "utf-8"));

      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ users }));

    } catch (err) {
      res.writeHead(500, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ message: "Failed to read users" }));
    }

  } else {
    res.writeHead(404, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ message: "Route not found" }));
  }

});
server2.listen(5000, () => console.log("Server running on port 4000"));

//5. Create an API that gets User by ID.

const server3 = http.createServer((req, res) => {
  const parsedUrl = new URL(req.url, `http://${req.headers.host}`);
  const pathParts = parsedUrl.pathname.split("/").filter(Boolean);

  if (req.method === "GET" && pathParts[0] === "user" && pathParts[1]) {
    const id = Number(pathParts[1]);

    if (!id) {
      res.writeHead(400, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ message: "Invalid user ID" }));
      return;
    }

    try {
      const users = JSON.parse(fs.readFileSync(USERS_FILE, "utf-8"));
      const user = users.find(u => u.id === id);

      if (!user) {
        res.writeHead(404, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ message: "User not found" }));
        return;
      }

      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ user }));

    } catch (err) {
      res.writeHead(500, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ message: "Failed to read users" }));
    }

  } else {
    res.writeHead(404, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ message: "Route not found" }));
  }
});

server3.listen(8080, () => console.log("Server running on port 8080"));
