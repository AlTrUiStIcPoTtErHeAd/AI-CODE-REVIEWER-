export const SECURITY_PATTERNS = {
  // Hardcoded secrets
  SECRET_KEY:
    /(?:key|secret|password|token|auth|api_key|private_key|aws_access_key_id|aws_secret_access_key)["']?\s*(?::|=)\s*["']([^"'\s]{10,})["']/gi,

  // SQL Injection
  SQL_INJECTION:
    /\.(?:query|execute|run)\s*\(\s*["'](?:SELECT|INSERT|UPDATE|DELETE).*\$\{.*\}["']\s*\)/gi,

  // XSS
  DANGEROUS_DOM: /(?:\.innerHTML|\.outerHTML)\s*=/gi,
  REACT_DANGEROUS: /dangerouslySetInnerHTML/gi,

  // Insecure Auth
  WEAK_JWT: /jwt\.sign\s*\(\s*.*,\s*["'](?:secret|password|123456)["']\s*\)/gi,

  // File Upload Risk
  UNSAFE_UPLOAD: /multer\.diskStorage\s*\(\s*\{\s*destination:.*\s*\}\s*\)/gi,
};

export const AI_PATTERNS = {
  // Typical AI-generated comments
  GENERIC_COMMENT:
    /\/\/\s*(?:This function handles|Helper function to|Example of|Auto-generated|Calculates the)\s+/gi,

  // Repetitive code patterns (simplified check for duplicate logical blocks)
  REPETITIVE_LOGIC: /(\{.*?\})[\s\S]*?\1/g,
};
