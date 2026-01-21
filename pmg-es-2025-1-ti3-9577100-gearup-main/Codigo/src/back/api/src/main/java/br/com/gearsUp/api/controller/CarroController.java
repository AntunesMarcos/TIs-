package br.com.gearsUp.api.controller;

import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import br.com.gearsUp.api.model.Carro;
import br.com.gearsUp.api.service.CarroService;

@RestController
@RequestMapping("/api/carros")
@CrossOrigin("*")
public class CarroController {
     @Autowired
    private CarroService carroService;

    //Salvar Carro
    @PostMapping
    public ResponseEntity<Carro> salvarCarro(@RequestBody Carro carro) {
        Carro carroSalvo = carroService.salvarCarro(carro);
        return ResponseEntity.status(HttpStatus.CREATED).body(carroSalvo);
    }

    // Excluir Carro
    @DeleteMapping("/{placa}")
    public ResponseEntity<Void> excluirCarro(@PathVariable String placa) {
        carroService.excluirCarro(placa);
        return ResponseEntity.status(HttpStatus.NO_CONTENT).build(); // Retorna 204
    }

    //Exibir Carros do Usuario
    @GetMapping("/{idUsuario}")
    public ResponseEntity<List<Carro>> listarCarrosPorUsuario(@PathVariable Long idUsuario){
        List<Carro> carros = carroService.getCarrosPorUsuario(idUsuario);
        return ResponseEntity.ok(carros);  // Retorna a lista de carros com status 200 OK
    }
}