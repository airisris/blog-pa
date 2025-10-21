/* INSTRUCTION: setup the posts & comments router here */
const express = require("express");
// create a express router
const router = express.Router();

const { isValidUser } = require("../middleware/auth");
const { isAdminOrAuthor } = require("../middleware/roles");
const {
  getPosts,
  getPost,
  addPost,
  updatePost,
  deletePost,
  publishPost,
} = require("../controllers/post");
const {
  getComments,
  addComment,
  updateComment,
  deleteComment,
} = require("../controllers/comment");
const Post = require("../models/post");
const Comment = require("../models/comment");

// get all posts
router.get("/", async (req, res) => {
  try {
    const category = req.query.category;
    const user = req.query.user;
    const page = req.query.page;
    const itemsPerPage = req.query.itemsPerPage;
    const order = req.query.order === "asc" ? 1 : -1;
    const sort = req.query.sort;
    res
      .status(200)
      .send(await getPosts(category, user, page, itemsPerPage, order, sort));
  } catch (error) {
    console.log(error);
    res.status(400).send({ message: error.message });
  }
});

// get one post
router.get("/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const post = await getPost(id);

    if (!post) {
      return res
        .status(404)
        .send({ error: "Post doesn't exist or not published yet" });
    }

    res.status(200).send(post);
  } catch (error) {
    console.log(error);
    res.status(400).send({ error: error.message });
  }
});

// add new post
router.post("/", isAdminOrAuthor, async (req, res) => {
  try {
    const title = req.body.title;
    const content = req.body.content;
    const category = req.body.category;
    const user = req.user.id;

    // error checking
    if (!title || !content || !category) {
      return res.status(400).send({
        message: "All the fields are required",
      });
    }

    res.status(200).send(await addPost(title, content, user, category));
  } catch (error) {
    console.log(error);
    res.status(400).send({ error: error.message });
  }
});

// update post
router.put("/:id", isAdminOrAuthor, async (req, res) => {
  try {
    const id = req.params.id;
    const title = req.body.title;
    const content = req.body.content;
    const category = req.body.category;
    const user = req.user;

    // error checking
    if (!title || !content || !category) {
      return res.status(400).send({
        message: "All the fields are required",
      });
    }

    const post = await Post.findById(id);

    if (user.role !== "admin" && post.user.toString() !== user._id.toString()) {
      return res.status(400).send({ error: "Access denied" });
    }

    res.status(200).send(await updatePost(id, title, content, category));
  } catch (error) {
    console.log(error);
    res.status(400).send({ error: error.message });
  }
});

// delete post
router.delete("/:id", isAdminOrAuthor, async (req, res) => {
  try {
    const id = req.params.id;
    const user = req.user;
    const post = await Post.findById(id);

    if (user.role !== "admin" && post.user.toString() !== user._id.toString()) {
      return res.status(400).send({ error: "Access denied" });
    }

    await deletePost(id);

    res.status(200).send({
      message: `Post with the ID of ${id} has been deleted`,
    });
  } catch (error) {
    console.log(error);
    res.status(400).send({ error: error.message });
  }
});

// publish post
router.post("/:id/publish", isAdminOrAuthor, async (req, res) => {
  try {
    const id = req.params.id;
    const user = req.user;

    const post = await Post.findById(id);

    if (user.role !== "admin" && post.user.toString() !== user._id.toString()) {
      return res.status(400).send({ error: "Access denied" });
    }

    if (post.status === "published") {
      return res.status(400).send({ error: "Post already published" });
    }

    res.status(200).send(await publishPost(id));
  } catch (error) {
    console.log(error);
    res.status(400).send({ error: error.message });
  }
});

// get all comments for a post
router.get("/:id/comments", async (req, res) => {
  try {
    const id = req.params.id;
    const page = req.query.page;
    const itemsPerPage = req.query.limit;
    const order = req.query.order === "asc" ? 1 : -1;
    const sort = req.query.sort;
    res
      .status(200)
      .send(await getComments(id, page, itemsPerPage, order, sort));
  } catch (error) {
    console.log(error);
    res.status(400).send({ message: error.message });
  }
});

// add new comment
router.post("/:id/comments", isValidUser, async (req, res) => {
  try {
    const content = req.body.content;
    const post = req.params.id;
    const user = req.user.id;

    // error checking
    if (!content) {
      return res.status(400).send({
        message: "All the fields are required",
      });
    }

    res.status(200).send(await addComment(content, post, user));
  } catch (error) {
    console.log(error);
    res.status(400).send({ error: error.message });
  }
});

// update comment
router.put("/:postId/comments/:id", isValidUser, async (req, res) => {
  try {
    // const postId = req.params.postId;
    const id = req.params.id;
    const content = req.body.content;
    const user = req.user;

    // error checking
    if (!content) {
      return res.status(400).send({
        message: "All the fields are required",
      });
    }

    const comment = await Comment.findById(id);

    if (
      user.role !== "admin" &&
      comment.user.toString() !== user._id.toString()
    ) {
      return res.status(400).send({ error: "Access denied" });
    }

    res.status(200).send(await updateComment(id, content));
  } catch (error) {
    console.log(error);
    res.status(400).send({ error: error.message });
  }
});

// delete comment
router.delete("/:postId/comments/:id", isValidUser, async (req, res) => {
  try {
    const id = req.params.id;
    const user = req.user;

    const comment = await Comment.findById(id);

    if (
      user.role !== "admin" &&
      comment.user.toString() !== user._id.toString()
    ) {
      return res.status(400).send({ error: "Access denied" });
    }

    await deleteComment(id);

    res.status(200).send({
      message: `Comment with the ID of ${id} has been deleted`,
    });
  } catch (error) {
    console.log(error);
    res.status(400).send({ error: error.message });
  }
});

module.exports = router;
