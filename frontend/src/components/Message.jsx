// components/Message.jsx - shows a success or error message box
// type can be "success", "error" or "info"
function Message({ type = "info", children }) {
  if (!children) return null;
  return <div className={`message message-${type}`}>{children}</div>;
}

export default Message;
