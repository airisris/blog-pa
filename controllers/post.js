/*
  INSTRUCTION: setup the Post controller here
*/
// import the Post model
const Post = require("../models/post");

async function getPosts(
  category,
  user,
  page = 1,
  itemsPerPage = 10,
  order = -1,
  sort = "published_on"
) {
  // create an empty container for filter
  let filter = {};
  // if category exists, then only add it into the filter container
  if (category) {
    filter.category = category;
  }
  if (user) {
    filter.user = user;
  }

  // apply the filters
  return await Post.find(filter)
    .populate("category")
    .populate("user")
    .limit(itemsPerPage) // limit the number of items
    .skip((page - 1) * itemsPerPage)
    .sort({ [sort]: order }); // published_on: -1
}

async function getPost(id) {
  // load the product data based on id
  return await Post.findOne({ _id: id, status: "published" });
}

async function addPost(title, content, user, category) {
  // create new post
  const newPost = new Post({
    title,
    content,
    user,
    category,
  });
  // save the new post into MongoDB
  await newPost.save(); // clicking the save button
  return newPost;
}

async function updatePost(id, title, content, category) {
  // update post
  return await Post.findByIdAndUpdate(
    id,
    {
      title,
      content,
      category,
    },
    {
      new: true,
    }
  );
}

async function deletePost(id) {
  // delete post
  return await Post.findByIdAndDelete(id);
}

async function publishPost(id) {
  // publish post
  return await Post.findByIdAndUpdate(
    id,
    {
      status: "published",
      published_on: Date.now(),
    },
    {
      new: true,
    }
  );
}

module.exports = {
  getPosts,
  getPost,
  addPost,
  updatePost,
  deletePost,
  publishPost,
};
