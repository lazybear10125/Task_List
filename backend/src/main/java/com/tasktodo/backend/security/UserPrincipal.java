package com.tasktodo.backend.security;

import java.util.Collection;
import java.util.List;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

public class UserPrincipal implements UserDetails {

  private final String userId;
  private final String email;
  private final String displayName;
  private final long tokenVersion;

  public UserPrincipal(String userId, String email, String displayName, long tokenVersion) {
    this.userId = userId;
    this.email = email;
    this.displayName = displayName;
    this.tokenVersion = tokenVersion;
  }

  public String getUserId() {
    return userId;
  }

  public String getEmail() {
    return email;
  }

  public String getDisplayName() {
    return displayName;
  }

  public long getTokenVersion() {
    return tokenVersion;
  }

  @Override
  public Collection<? extends GrantedAuthority> getAuthorities() {
    return List.of(new SimpleGrantedAuthority("ROLE_USER"));
  }

  @Override
  public String getPassword() {
    return "";
  }

  @Override
  public String getUsername() {
    return email;
  }
}
