package za.brcsa.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import za.brcsa.model.CommitteeMember;
import za.brcsa.model.SecretaryRequest;
import za.brcsa.repository.CommitteeMemberRepository;
import za.brcsa.repository.SecretaryRequestRepository;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class SecretaryRequestController {
    private final SecretaryRequestRepository requestRepository;
    private final CommitteeMemberRepository committeeRepo;

    public SecretaryRequestController(SecretaryRequestRepository requestRepository, CommitteeMemberRepository committeeRepo) {
        this.requestRepository = requestRepository;
        this.committeeRepo = committeeRepo;
    }

    @PostMapping("/secretary-requests")
    public ResponseEntity<?> submit(@RequestBody SecretaryRequest req) {
        req.setStatus("pending");
        var saved = requestRepository.save(req);
        return ResponseEntity.ok(saved);
    }

    @GetMapping("/admin/secretary-requests")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<SecretaryRequest>> pending() {
        return ResponseEntity.ok(requestRepository.findByStatus("pending"));
    }

    @PostMapping("/admin/secretary-requests/{id}/approve")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> approve(@PathVariable Long id) {
        var opt = requestRepository.findById(id);
        if (opt.isEmpty()) return ResponseEntity.notFound().build();
        var req = opt.get();
        req.setStatus("approved");
        requestRepository.save(req);

        CommitteeMember m = new CommitteeMember();
        m.setGroupId(req.getGroupId());
        m.setName(req.getName());
        m.setEmail(req.getEmail());
        m.setPosition(req.getPosition());
        m.setBranch(req.getBranch());
        m.setPictureUrl(req.getPictureUrl());
        m.setStatus("approved");
        committeeRepo.save(m);

        return ResponseEntity.ok(Map.of("status", "approved"));
    }
}
