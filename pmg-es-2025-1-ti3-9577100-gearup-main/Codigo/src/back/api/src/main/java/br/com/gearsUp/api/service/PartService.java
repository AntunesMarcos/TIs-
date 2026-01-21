package br.com.gearsUp.api.service;

import br.com.gearsUp.api.model.Part;
import br.com.gearsUp.api.repository.PartRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
public class PartService {

    private final PartRepository repository;

    @Autowired
    public PartService(PartRepository repository) {
        this.repository = repository;
    }

    // Encontrar todas as peças
    public List<Part> findAll() {
        return repository.findAll();
    }

    // Salvar uma nova peça ou atualizar uma existente
    @Transactional
    public Part save(Part part) {
        return repository.save(part);
    }

    // Deletar peça por ID
    @Transactional
    public void deleteById(Long id) {
        repository.deleteById(id);
    }

    // Buscar peça por ID
    public Part findById(Long id) {
        Optional<Part> part = repository.findById(id);
        return part.orElse(null);  // Retorna a peça se encontrada, caso contrário, retorna null
    }

    // Atualizar dados de uma peça
    @Transactional
    public Part update(Long id, Part part) {
        Optional<Part> existingPart = repository.findById(id);
        
        if (existingPart.isPresent()) {
            Part updatedPart = existingPart.get();
            updatedPart.setCode(part.getCode());
            updatedPart.setName(part.getName());
            updatedPart.setCategory(part.getCategory());
            updatedPart.setCost(part.getCost());
            updatedPart.setPrice(part.getPrice());
            updatedPart.setStock(part.getStock());
            updatedPart.setMinStock(part.getMinStock());
            updatedPart.setLocation(part.getLocation());
            updatedPart.setSupplier(part.getSupplier());
            return repository.save(updatedPart);  // Atualiza a peça
        }
        
        return null;  // Retorna null se a peça não foi encontrada
    }
}
