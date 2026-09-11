package za.brcsa.controller;

import org.springframework.web.bind.annotation.*;
import za.brcsa.model.Complaint;
import za.brcsa.repository.ComplaintRepository;

import java.util.List;

@RestController
@RequestMapping("/api/complaints")
@CrossOrigin(origins = "*")
public class ComplaintController {
    private final ComplaintRepository complaintRepository;

    public ComplaintController(ComplaintRepository complaintRepository) {
        this.complaintRepository = complaintRepository;
    }

    @GetMapping
    public List<Complaint> list() {
        return complaintRepository.findAll();
    }

    @PostMapping
    public Complaint create(@RequestBody Complaint complaint) {
        return complaintRepository.save(complaint);
    }
}
