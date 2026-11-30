"use client";

import MuiLink, { type LinkProps as MuiLinkProps } from "@mui/material/Link";
import NextLink from "next/link";

type LinkProps = Omit<MuiLinkProps, "href"> & { href: string };

export function Link(props: LinkProps) {
  return <MuiLink component={NextLink} {...props} />;
}
