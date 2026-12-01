package com.wordfall.web;

import com.wordfall.dto.Dtos.SettingsDto;
import com.wordfall.entity.User;
import com.wordfall.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

/** Per-account audio settings (music / sound effects on or off). Any logged-in user. */
@RestController
@RequestMapping("/api/settings")
public class SettingsController {

    private final UserRepository users;

    public SettingsController(UserRepository users) {
        this.users = users;
    }

    @GetMapping("/me")
    public SettingsDto get(Authentication auth) {
        return toDto(currentUser(auth));
    }

    @PutMapping("/me")
    public SettingsDto save(Authentication auth, @RequestBody SettingsDto req) {
        User u = currentUser(auth);
        if (req.musicEnabled() != null) u.setMusicEnabled(req.musicEnabled());
        if (req.soundEnabled() != null) u.setSoundEnabled(req.soundEnabled());
        return toDto(users.save(u));
    }

    private User currentUser(Authentication auth) {
        return users.findByUsername(auth.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Unknown user"));
    }

    /** null (never set) counts as enabled */
    private static SettingsDto toDto(User u) {
        return new SettingsDto(!Boolean.FALSE.equals(u.getMusicEnabled()),
                !Boolean.FALSE.equals(u.getSoundEnabled()));
    }
}
