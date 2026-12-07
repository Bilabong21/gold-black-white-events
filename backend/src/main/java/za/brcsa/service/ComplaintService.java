package za.brcsa.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import za.brcsa.model.Branch;
import za.brcsa.model.Complaint;
import za.brcsa.repository.BranchRepository;
import za.brcsa.repository.ComplaintRepository;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@Service
@Transactional
public class ComplaintService {

    private final ComplaintRepository repo;
    private final BranchRepository branchRepo;
    private final MailService mailService;

    public ComplaintService(ComplaintRepository repo, BranchRepository branchRepo, MailService mailService) {
        this.repo = repo;
        this.branchRepo = branchRepo;
        this.mailService = mailService;
    }

    public List<Complaint> findAll(String status) {
        if (status != null) return repo.findByStatus(status);
        return repo.findAllByOrderByCreatedAtDesc();
    }

    public Optional<Complaint> findById(UUID id) { return repo.findById(id); }

    public Complaint create(Map<String, Object> input) {
        Complaint c = new Complaint();
        if (input.containsKey("fullName"))  c.setFullName((String) input.get("fullName"));
        if (input.containsKey("email"))     c.setEmail((String) input.get("email"));
        if (input.containsKey("phone"))     c.setPhone((String) input.get("phone"));
        if (input.containsKey("subject"))   c.setSubject((String) input.get("subject"));
        if (input.containsKey("category"))  c.setCategory((String) input.get("category"));
        if (input.containsKey("message"))   c.setMessage((String) input.get("message"));
        if (input.containsKey("branchId") && input.get("branchId") != null)
            c.setBranchId(UUID.fromString((String) input.get("branchId")));
        if (input.containsKey("groupId") && input.get("groupId") != null)
            c.setGroupId(UUID.fromString((String) input.get("groupId")));
        c.setStatus("open");
        Complaint saved = repo.save(c);

        // Notify the synod office by email (fails soft — the complaint is
        // already stored in the system either way).
        try {
            String branchName = null;
            if (saved.getBranchId() != null) {
                branchName = branchRepo.findById(saved.getBranchId())
                        .map(Branch::getName).orElse(null);
            }
            mailService.sendComplaintNotification(
                    branchName, saved.getFullName(), saved.getEmail(), saved.getPhone(),
                    saved.getSubject(), saved.getCategory(), saved.getMessage());
        } catch (Exception e) {
            // Never fail the complaint submission because of a mail problem.
        }

        return saved;
    }

    public Complaint updateStatus(UUID id, String status) {
        Complaint c = repo.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Complaint not found."));
        c.setStatus(status);
        return repo.save(c);
    }
}
