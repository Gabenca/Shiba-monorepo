import { describe, it, expect } from "vitest";
import { screen } from "@testing-library/react";
import { ProtectedRoute } from "./protected-route";
import { render } from "../test/test-utils";

describe("ProtectedRoute", () => {
  it("renders children when authenticated", () => {
    render(<ProtectedRoute isAuth={true}><div data-testid="protected-content">Secret</div></ProtectedRoute>);
    expect(screen.getByTestId("protected-content")).toBeInTheDocument();
  });

  it("redirects to login when not authenticated", () => {
    const { container } = render(
      <ProtectedRoute isAuth={false}><div data-testid="protected-content">Secret</div></ProtectedRoute>,
    );
    expect(container.querySelector("[data-testid='protected-content']")).not.toBeInTheDocument();
  });
});
