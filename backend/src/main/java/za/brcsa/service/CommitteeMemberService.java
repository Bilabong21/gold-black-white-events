package za.brcsa.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import za.brcsa.model.CommitteeMember;
import za.brcsa.repository.CommitteeMemberRepository;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@Service
@Transactional
public class CommitteeMemberService {

    private final CommitteeMemberRepository repo;

    public CommitteeMemberService(CommitteeMemberRepository repo) { this.repo = repo; }

    public List<CommitteeMember> findAll(String groupId, String status) {
        if (groupId != null && status != null)
            return repo.findByGroupIdAndStatus(UUID.fromString(groupId), status);
        if (groupId != null)
            return repo.findByGroupId(UUID.fromString(groupId));
        if (status != null)
            return repo.findByStatus(status);
        return repo.findAll();
    }

    public Optional<CommitteeMember> findById(UUID id) { return repo.findById(id); }

    public CommitteeMember create(Map<String, Object> input) {
        CommitteeMember m = new CommitteeMember();
        applyInput(m, input);
        m.setStatus("pending");
        return repo.save(m);
    }

    public CommitteeMember update(UUID id, Map<String, Object> input) {
        CommitteeMember m = repo.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Committee member not found."));
        applyInput(m, input);
        return repo.save(m);
    }

    public CommitteeMember setStatus(UUID id, String status) {
        CommitteeMember m = repo.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Committee member not found."));
        m.setStatus(status);
        return repo.save(m);
    }

    public boolean delete(UUID id) {
        if (!repo.existsById(id)) return false;
        repo.deleteById(id);
        return true;
    }

    private void applyInput(CommitteeMember m, Map<String, Object> input) {
        if (input.containsKey("groupId") && input.get("groupId") != null)
            m.setGroupId(UUID.fromString((String) input.get("groupId")));
        if (input.containsKey("name"))       m.setName((String) input.get("name"));
        if (input.containsKey("email"))      m.setEmail((String) input.get("email"));
        if (input.containsKey("position"))   m.setPosition((String) input.get("position"));
        if (input.containsKey("branch"))     m.setBranch((String) input.get("branch"));
        if (input.containsKey("pictureUrl")) m.setPictureUrl((String) input.get("pictureUrl"));
    }
}
