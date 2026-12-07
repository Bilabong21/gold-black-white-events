package za.brcsa.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import za.brcsa.service.ProfileService;
import za.brcsa.security.JwtUtil;

import java.util.Map;

/**
 * REST fallback for auth (for non-GraphQL clients).
 * GraphQL clients should use the register/login mutations instead.
 */
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final ProfileService profileService;
    private final JwtUtil jwtUtil;

    public AuthController(ProfileService profileService, JwtUtil jwtUtil) {
        this.profileService = profileService;
        this.jwtUtil = jwtUtil;
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody Map<String, Object> body) {
        try {
            var profile = profileService.register(body);
            var token = jwtUtil.generateToken(profile.getEmail(), profile.getRole());
            return ResponseEntity.ok(Map.of(
                "token", token,
                "expiresIn", 86400,
                "email", profile.getEmail(),
                "role", profile.getRole()
            ));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> body) {
        try {
            var profile = profileService.authenticate(body.get("email"), body.get("password"));
            var token = jwtUtil.generateToken(profile.getEmail(), profile.getRole());
            return ResponseEntity.ok(Map.of(
                "token", token,
                "expiresIn", 86400,
                "email", profile.getEmail(),
                "role", profile.getRole()
            ));
        } catch (Exception e) {
            return ResponseEntity.status(401).body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/password-policy")
    public ResponseEntity<?> passwordPolicy() {
        return ResponseEntity.ok(Map.of(
            "minLength", 8,
            "rules", new String[]{
                "At least 8 characters",
                "Mix of uppercase and lowercase letters",
                "At least one number"
            }
        ));
    }
}
