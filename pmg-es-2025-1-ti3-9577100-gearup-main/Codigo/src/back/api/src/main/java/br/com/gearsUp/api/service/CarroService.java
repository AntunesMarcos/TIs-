package br.com.gearsUp.api.service;
import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.com.gearsUp.api.repository.CarroRepository;
import br.com.gearsUp.api.repository.ClienteRepository;
import br.com.gearsUp.api.model.Carro;
import br.com.gearsUp.api.model.Cliente;

@Service
public class CarroService {
        
    @Autowired
    private CarroRepository carroRepository;

    @Autowired
    private ClienteRepository clienteRepository;

    @Transactional
    public Carro salvarCarro(Carro carro){
        // Verifica se o usuário está presente no objeto carro
        if (carro.getCliente() == null || carro.getCliente().getId() == null) {
            throw new RuntimeException("Cliente não encontrado");
        }
        
        Cliente cliente = clienteRepository.findById(carro.getCliente().getId())
            .orElseThrow(() -> new RuntimeException("Cliente não encontrado"));

        carro.setCliente(cliente);

        // Se a foto for passada como base64, converte para byte[] e salva
        if (carro.getFoto() != null && carro.getFoto().length > 0) {
        }

        // Salva o carro no banco de dados
        return carroRepository.save(carro); 
    }

    @Transactional
    public void excluirCarro(String placa){
        Optional<Carro> carroOptional = carroRepository.findByPlaca(placa);
        if(carroOptional.isPresent()){
            carroRepository.delete(carroOptional.get());
        } else {
            throw new RuntimeException("Carro com placa " + placa + " não encontrado.");
        }
    }

    @Transactional
    public List<Carro> getCarrosPorUsuario(Long idUsuario){
        return carroRepository.findByClienteId(idUsuario);
    }
}
