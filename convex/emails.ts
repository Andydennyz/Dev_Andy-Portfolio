"use node";

import escapeHtml from "escape-html";
import { Hercules } from "@usehercules/sdk";
import { v } from "convex/values";
import { env, internalAction } from "./_generated/server";
import { herculesToken } from "./hercules";
import { ALERT_RECIPIENT, OWNER_EMAIL } from "./shared/owner";

/** Emails the owner about a new contact message. A failed send never blocks the inbox. */
export const sendMessageAlert = internalAction({
  args: { name: v.string(), email: v.string(), topic: v.string(), body: v.string() },
  handler: async (ctx, args) => {
    // Defaults to the owner's own address once it is verified in the Email tab.
    const from = env.ALERT_SENDER_EMAIL ?? OWNER_EMAIL;

    const hercules = new Hercules({ apiKey: await herculesToken(ctx), apiVersion: "2025-12-09" });
    const name = escapeHtml(args.name);
    const email = escapeHtml(args.email);
    const topic = escapeHtml(args.topic);
    const body = escapeHtml(args.body).replace(/\n/g, "<br />");

    try {
      await hercules.email.send({
        from: `Portfolio Inbox <${from}>`,
        to: ALERT_RECIPIENT,
        reply_to: args.email,
        subject: `New message: ${args.topic} — from ${args.name}`,
        text: `New portfolio message\n\nFrom: ${args.name} <${args.email}>\nTopic: ${args.topic}\n\n${args.body}\n\nReply to this email to answer ${args.name} directly.`,
        html: `
          <div style="font-family:ui-monospace,Menlo,monospace;background:#0d0b14;color:#ece9f5;padding:28px;border-radius:12px">
            <p style="color:#8b7cf6;letter-spacing:3px;font-size:11px;margin:0 0 16px">NEW TRANSMISSION · PORTFOLIO</p>
            <p style="margin:0 0 6px"><strong>${name}</strong> &lt;${email}&gt;</p>
            <p style="margin:0 0 20px;color:#a6a1b8">Topic: ${topic}</p>
            <div style="border-left:2px solid #8b7cf6;padding-left:14px;line-height:1.6">${body}</div>
            <p style="margin:24px 0 0;color:#a6a1b8;font-size:12px">Reply to this email to answer ${name} directly.</p>
          </div>`,
      });
    } catch (error) {
      // The message is already saved in the inbox, so a failed alert is not fatal.
      console.error("Failed to send message alert", error);
    }
    return null;
  },
});
