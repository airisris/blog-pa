/*
  INSTRUCTION: setup the Comment controller here
*/
// import the Comment model
const Comment = require("../models/comment");

async function getComments(
  id,
  page = 1,
  itemsPerPage = 10,
  order = -1,
  sort = "created_on"
) {
  // apply the filters
  return await Comment.find({ post: id })
    .populate("user")
    .limit(itemsPerPage) // limit the number of items
    .skip((page - 1) * itemsPerPage)
    .sort({ [sort]: order }); // created_on: -1
}

async function addComment(content, post, user) {
  // create new comment
  const newComment = new Comment({
    content,
    post,
    user,
  });
  // save the new comment into MongoDB
  await newComment.save(); // clicking the save button
  return newComment;
}

async function updateComment(id, content) {
  // update comment
  return await Comment.findByIdAndUpdate(
    id,
    {
      content,
    },
    {
      new: true,
    }
  );
}

async function deleteComment(id) {
  // delete comment
  return await Comment.findByIdAndDelete(id);
}

module.exports = {
  getComments,
  addComment,
  updateComment,
  deleteComment,
};
