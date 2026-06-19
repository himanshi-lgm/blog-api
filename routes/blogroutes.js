const express = require("express");
const fs = require("fs");
const path = require("path");
const router = express.Router();
const FilePath = path.join(__dirname, "../data/blog.json");

const readBlogs = () => {
  const data = fs.readFileSync(FilePath, "utf-8");
  if (!data || !data.trim()) {
    return [];
  }
  try {
    return JSON.parse(data);
  } catch (err) {
    console.error("Failed to parse blogs JSON:", err.message);
    // recover by returning empty array to avoid crashing requests
    return [];
  }
};
const writeBlogs = (data) => {
  fs.writeFileSync(FilePath, JSON.stringify(data, null, 2));
};

router.get("/", (req, res) => {
  const blogs = readBlogs();
  res.json(blogs);
});

router.get("/:id", (req, res, next) => {
  const blogs = readBlogs();
  const blog = blogs.find((b) => b.id === parseInt(req.params.id, 10));
  if (!blog) {
    const error = new Error("Blog not found");
    error.status = 404;
    return next(error);
  }

  res.json(blog);
});

router.post("/", (req, res, next) => {
  try {
    const blogs = readBlogs();
    const newBlog = {
      id: blogs.length ? blogs[blogs.length - 1].id + 1 : 1,
      title: req.body.title,
      content: req.body.content,
      author: req.body.author,
    };
    blogs.push(newBlog);
    writeBlogs(blogs);

    res.status(201).json(newBlog);
  } catch (err) {
    next(err);
  }
});

router.put("/:id", (req, res, next) => {
  try {
    const blogs = readBlogs();
    const blogIndex = blogs.findIndex((b) => b.id === parseInt(req.params.id, 10));

    if (blogIndex === -1) {
      const error = new Error("Blog not found");
      error.status = 404;
      return next(error);
    }

    blogs[blogIndex] = { ...blogs[blogIndex], ...req.body };
    writeBlogs(blogs);

    res.json(blogs[blogIndex]);
  } catch (err) {
    next(err);
  }
});

router.delete("/:id", (req, res, next) => {
  try {
    const blogs = readBlogs();
    const blogIndex = blogs.findIndex((b) => b.id === parseInt(req.params.id, 10));

    if (blogIndex === -1) {
      const error = new Error("Blog not found");
      error.status = 404;
      return next(error);
    }

    blogs.splice(blogIndex, 1);
    writeBlogs(blogs);

    res.json({ success: true, message: "Blog deleted" });
  } catch (err) {
    next(err);
  }
});

module.exports = router;