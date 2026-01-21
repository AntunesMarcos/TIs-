package br.com.gearsUp.api.repository;

import br.com.gearsUp.api.model.Part;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PartRepository extends JpaRepository<Part, Long> {
    
}
