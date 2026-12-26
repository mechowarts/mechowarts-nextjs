// A busy computer can need more than the usual second to show an answer.
if (typeof document !== "undefined") {
  const { configure } = await import("@testing-library/react");
  configure({ asyncUtilTimeout: 8000 });
}

export {};
