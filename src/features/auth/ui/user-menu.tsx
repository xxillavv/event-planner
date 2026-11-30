"use client";

import LogoutIcon from "@mui/icons-material/Logout";
import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import Divider from "@mui/material/Divider";
import IconButton from "@mui/material/IconButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import Typography from "@mui/material/Typography";
import { useQueryClient } from "@tanstack/react-query";
import { useState, useTransition } from "react";

import { logout } from "~/server/actions/auth";

type UserMenuProps = {
  name?: string | null;
  email?: string | null;
  image?: string | null;
};

export function UserMenu({ name, email, image }: UserMenuProps) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [isPending, startTransition] = useTransition();
  const queryClient = useQueryClient();
  const label = name ?? email ?? "";

  const handleLogout = () => {
    startTransition(async () => {
      queryClient.clear();
      await logout();
    });
  };

  return (
    <>
      <IconButton
        onClick={(event) => setAnchor(event.currentTarget)}
        aria-label="Меню користувача"
        aria-haspopup="menu"
        aria-expanded={Boolean(anchor)}
      >
        <Avatar
          src={image ?? undefined}
          alt={label}
          sx={{ width: 32, height: 32 }}
        >
          {label.charAt(0).toUpperCase()}
        </Avatar>
      </IconButton>
      <Menu
        anchorEl={anchor}
        open={Boolean(anchor)}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Box sx={{ px: 2, py: 1, maxWidth: 260 }}>
          {name && (
            <Typography variant="subtitle2" noWrap>
              {name}
            </Typography>
          )}
          {email && (
            <Typography variant="body2" color="text.secondary" noWrap>
              {email}
            </Typography>
          )}
        </Box>
        <Divider />
        <MenuItem onClick={handleLogout} disabled={isPending}>
          <ListItemIcon>
            <LogoutIcon fontSize="small" />
          </ListItemIcon>
          Вийти
        </MenuItem>
      </Menu>
    </>
  );
}
