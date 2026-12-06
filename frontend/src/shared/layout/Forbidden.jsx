import React from "react";
import { ErrorScreen } from "./NotFound.jsx";

export default function Forbidden() {
  return (
    <ErrorScreen
      code="403"
      title="You do not have access here"
      body="This screen belongs to a different account type. If you think you should see it, ask an administrator to check your role."
    />
  );
}
