// Requires authMiddleware.protect to have run first (req.user must be set)
const adminMiddleware = (req, res, next) => {
  if (req.user && req.user.role === "admin") {
    return next();
  }
  return res.status(403).json({
    success: false,
    message: "Forbidden: admin access required",
  });
};

export default adminMiddleware;
