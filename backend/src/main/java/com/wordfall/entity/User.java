package com.wordfall.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;

@Entity
@Table(name = "users")
@Getter
@Setter
@NoArgsConstructor
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 40)
    private String username;

    @Column(nullable = false)
    private String passwordHash;

    /** PLAYER or ADMIN */
    @Column(nullable = false, length = 20)
    private String role;

    @Column(nullable = false)
    private Instant createdAt = Instant.now();

    /** Audio settings per account. Nullable so existing rows keep working (null = enabled). */
    private Boolean musicEnabled;

    private Boolean soundEnabled;
}
