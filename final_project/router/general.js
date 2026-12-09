const express = require("express");
const axios = require("axios");
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();

// Register a new user
public_users.post("/register", (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res
      .status(400)
      .json({ message: "Username and password are required" });
  }

  if (!isValid(username)) {
    return res.status(400).json({ message: "Invalid username" });
  }

  const userExists = users.some((user) => user.username === username);
  if (userExists) {
    return res.status(409).json({ message: "Username already exists!" });
  }

  users.push({ username, password });
  return res
    .status(201)
    .json({ message: "User successfully registered. Now you can login" });
});

// Get the book list available in the shop
public_users.get("/", function (req, res) {
  return res.status(200).json({ books });
});

// Get book details based on ISBN
public_users.get("/isbn/:isbn", function (req, res) {
  const isbn = req.params.isbn;
  if (books[isbn]) {
    return res.status(200).json(books[isbn]);
  }
  return res.status(404).json({ message: `Book with ISBN ${isbn} not found` });
});

// Get book details based on author
public_users.get("/author/:author", function (req, res) {
  const authorParam = req.params.author.toLowerCase();
  const matchingBooks = {};

  Object.keys(books).forEach((isbn) => {
    if (books[isbn].author.toLowerCase() === authorParam) {
      matchingBooks[isbn] = books[isbn];
    }
  });

  if (Object.keys(matchingBooks).length > 0) {
    return res.status(200).json({ booksbyauthor: matchingBooks });
  }
  return res
    .status(404)
    .json({ message: `No books found for author: ${req.params.author}` });
});

// Get all books based on title
public_users.get("/title/:title", function (req, res) {
  const titleParam = req.params.title.toLowerCase();
  const matchingBooks = {};

  Object.keys(books).forEach((isbn) => {
    if (books[isbn].title.toLowerCase() === titleParam) {
      matchingBooks[isbn] = books[isbn];
    }
  });

  if (Object.keys(matchingBooks).length > 0) {
    return res.status(200).json({ booksbytitle: matchingBooks });
  }
  return res
    .status(404)
    .json({ message: `No books found with title: ${req.params.title}` });
});

// Get book review
public_users.get("/review/:isbn", function (req, res) {
  const isbn = req.params.isbn;
  if (books[isbn]) {
    return res.status(200).json(books[isbn].reviews);
  }
  return res.status(404).json({ message: `Book with ISBN ${isbn} not found` });
});

// --- Axios async/await helper functions (Task 11) ---
const BASE_URL = "http://localhost:5000";

const getAllBooksAsync = async () => {
  const response = await axios.get(`${BASE_URL}/`);
  return response.data;
};

const getBookByISBNAsync = async (isbn) => {
  const response = await axios.get(
    `${BASE_URL}/isbn/${encodeURIComponent(isbn)}`,
  );
  return response.data;
};

const getBooksByAuthorAsync = async (author) => {
  const response = await axios.get(
    `${BASE_URL}/author/${encodeURIComponent(author)}`,
  );
  return response.data;
};

const getBooksByTitleAsync = async (title) => {
  const response = await axios.get(
    `${BASE_URL}/title/${encodeURIComponent(title)}`,
  );
  return response.data;
};

module.exports.general = public_users;
module.exports.getAllBooksAsync = getAllBooksAsync;
module.exports.getBookByISBNAsync = getBookByISBNAsync;
module.exports.getBooksByAuthorAsync = getBooksByAuthorAsync;
module.exports.getBooksByTitleAsync = getBooksByTitleAsync;
