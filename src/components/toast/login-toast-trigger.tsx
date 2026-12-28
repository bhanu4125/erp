"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { useToast } from "./toast-provider";

export function LoginToastTrigger() {
  const params = useSearchParams();
  const { showToast } = useToast();
  const fired = useRef(false);

  useEffect(() => {
    if (params.get("loggedIn") === "true" && !fired.current) {
      fired.current = true;
      showToast("Success", "You Are Just Logged In!");
    }
  }, [params, showToast]);

  return null;
}
