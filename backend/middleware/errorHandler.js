const errorHandler = (err, req, res, next) => {
  console.error(err.message);

  if (err instanceof Error && err.message.includes('Only')) {
    return res.status(400).json({error: err.message})
  }

  res.status(500).json({error: 'Something went wrong on the server'})
}

module.exports = errorHandler;
