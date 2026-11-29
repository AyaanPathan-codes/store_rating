// validate(schema) parses req.body and swaps in the cleaned version (trimmed, lowercased email...)
export const validate = (schema) => (req, res, next) => {
  req.body = schema.parse(req.body ?? {});
  next();
};