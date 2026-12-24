import { afterEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { AuthState } from "@/features/auth/actions";

const send = vi.fn<(prev: AuthState, fd: FormData) => Promise<AuthState>>();
const verify = vi.fn<(prev: AuthState, fd: FormData) => Promise<AuthState>>();

vi.mock("@/features/auth/actions", () => ({
  sendCodeAction: (prev: AuthState, fd: FormData) => send(prev, fd),
  verifyCodeAction: (prev: AuthState, fd: FormData) => verify(prev, fd),
}));

const { EmailCodeSignIn } = await import("@/features/auth/email-code-sign-in");

afterEach(() => {
  cleanup();
  send.mockReset();
  verify.mockReset();
});

async function submit(button: HTMLElement) {
  await act(async () => {
    fireEvent.click(button);
  });
}

describe("EmailCodeSignIn", () => {
  it("sends a code, then shows the code step with resend cooldown and the link note", async () => {
    send.mockResolvedValue({ ok: true, sentTo: "ada@example.com", sendId: "s1" });
    render(<EmailCodeSignIn next="/resources/aurora" above={<p>social</p>} />);
    expect(screen.getByText("social")).toBeTruthy();
    expect(document.querySelector("input[type=password]")).toBeNull();

    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "ada@example.com" } });
    await submit(screen.getByRole("button", { name: "Send code" }));

    expect(send).toHaveBeenCalledTimes(1);
    const fd = send.mock.calls[0][1];
    expect(fd.get("email")).toBe("ada@example.com");
    expect(fd.get("next")).toBe("/resources/aurora");

    expect(screen.getByRole("heading", { name: "Check your email" })).toBeTruthy();
    expect(screen.getByLabelText("Sign-in code")).toBeTruthy();
    expect(screen.getByText(/may hold a sign-in link instead/)).toBeTruthy();
    const resend = screen.getByRole("button", { name: /resend in \d+s/ }) as HTMLButtonElement;
    expect(resend.disabled).toBe(true);
    // Social buttons are step one only.
    expect(screen.queryByText("social")).toBeNull();
  });

  it("shows an honest error for a wrong code and lets the visitor change the email", async () => {
    send.mockResolvedValue({ ok: true, sentTo: "ada@example.com", sendId: "s1" });
    verify.mockResolvedValue({ ok: false, fieldErrors: { token: "That code didn't work. Check the newest email, or send a new code." } });
    render(<EmailCodeSignIn next="/dashboard" />);
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "ada@example.com" } });
    await submit(screen.getByRole("button", { name: "Send code" }));

    fireEvent.change(screen.getByLabelText("Sign-in code"), { target: { value: "12345" } });
    await submit(screen.getByRole("button", { name: "Verify and continue" }));
    expect(verify.mock.calls[0][1].get("email")).toBe("ada@example.com");
    expect(screen.getByText(/That code didn't work/)).toBeTruthy();

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Use a different email" }));
    });
    expect(screen.getByRole("button", { name: "Send code" })).toBeTruthy();
    expect((screen.getByLabelText("Email") as HTMLInputElement).value).toBe("ada@example.com");
  });

  it("stays on step one with the message when sending fails", async () => {
    send.mockResolvedValue({ ok: false, sentTo: "ada@example.com", message: "Too many sign-in emails were sent recently. Wait a minute, then ask for a new code." });
    render(<EmailCodeSignIn next="/dashboard" />);
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "ada@example.com" } });
    await submit(screen.getByRole("button", { name: "Send code" }));
    expect(screen.getByText(/Too many sign-in emails/)).toBeTruthy();
    expect(screen.queryByLabelText("Sign-in code")).toBeNull();
  });
});
