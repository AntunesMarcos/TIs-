package br.com.gearsUp.api.controller;

import br.com.gearsUp.api.model.Part;
import br.com.gearsUp.api.service.PartService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/parts")
@CrossOrigin(origins = "*") 
public class PartController {

    private final PartService service;

    public PartController(PartService service) {
        this.service = service;
    }

    // Método para obter todas as peças
    @GetMapping
    public ResponseEntity<List<Part>> getAll() {
        try {
            List<Part> parts = service.findAll();
            return ResponseEntity.status(HttpStatus.OK).body(parts);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(null);
        }
    }

    // Método para adicionar uma nova peça
    @PostMapping
    public ResponseEntity<Part> create(@RequestBody Part part) {
        try {
            Part savedPart = service.save(part);
            return ResponseEntity.status(HttpStatus.CREATED).body(savedPart);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(null);
        }
    }

    // Método para atualizar uma peça existente
    @PutMapping("/{id}")
    public ResponseEntity<Part> update(@PathVariable Long id, @RequestBody Part part) {
        try {
            Part existingPart = service.findById(id);
            if (existingPart == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(null);  // Se não encontrado, retorna 404
            }
            part.setId(id);  // Atualiza o ID para garantir que está atualizando a peça certa
            Part updatedPart = service.save(part);
            return ResponseEntity.status(HttpStatus.OK).body(updatedPart);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(null);
        }
    }

    // Método para excluir uma peça
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        try {
            Part existingPart = service.findById(id);
            if (existingPart == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).build();  // Se não encontrado, retorna 404
            }
            service.deleteById(id);
            return ResponseEntity.status(HttpStatus.NO_CONTENT).build();  // Retorna 204 após excluir com sucesso
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
}
