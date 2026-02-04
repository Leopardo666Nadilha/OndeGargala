'use client';

import { useState } from 'react';
import styles from "./page.module.css";
import { Cpu, MonitorPlay, Zap, MemoryStick, Search } from 'lucide-react';

export default function Home() {
  const [formData, setFormData] = useState({
    cpu: '',
    gpu: '',
    ram: '',
    psu: ''
  });

  const handleSubmit = (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    console.log("Dados enviados:", formData);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div className={styles.main}>
      
      {/* HERO SECTION */}
      <section className={styles.hero}>
        <h1 className={styles.title}>
          Descubra qual será o<br />seu próximo upgrade.
        </h1>
        <p className={styles.subtitle}>
          Analise o equilíbrio entre seus principais componentes. 
          Evite gargalos e economize dinheiro.
        </p>
      </section>

      {/* CARD FLUTUANTE (Inputs) */}
      <div className={styles.cardWrapper}>
        <form className={styles.card} onSubmit={handleSubmit}>
          
          <div className={styles.formGrid}>
            
            {/* Coluna Esquerda: PERFORMANCE */}
            <div>
              <div className={`${styles.sectionTitle} ${styles.perfTitle}`}>
                <MonitorPlay size={16} /> Performance Core
              </div>
              
              <div className={styles.inputsContainer}>
                {/* Input CPU */}
                <div className={styles.inputGroup}>
                  <label className={styles.label}>Processador (CPU)</label>
                  <div className={styles.inputWrapper}>
                    <Cpu size={18} className={styles.inputIcon} />
                    <input 
                      name="cpu"
                      type="text" 
                      placeholder="Ex: Ryzen 5 5600" 
                      className={styles.input}
                      value={formData.cpu}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                {/* Input GPU */}
                <div className={styles.inputGroup}>
                  <label className={styles.label}>Placa de Vídeo (GPU)</label>
                  <div className={styles.inputWrapper}>
                    <MonitorPlay size={18} className={styles.inputIcon} />
                    <input 
                      name="gpu"
                      type="text" 
                      placeholder="Ex: RTX 3060" 
                      className={styles.input}
                      value={formData.gpu}
                      onChange={handleChange}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Coluna Direita: ESTRUTURA */}
            <div>
              <div className={`${styles.sectionTitle} ${styles.structTitle}`}>
                <Zap size={16} /> Sistema & Energia
              </div>

              <div className={styles.inputsContainer}>
                {/* Select RAM */}
                <div className={styles.inputGroup}>
                  <label className={styles.label}>Memória RAM</label>
                  <div className={styles.inputWrapper}>
                    <MemoryStick size={18} className={styles.inputIcon} />
                    <select 
                      name="ram"
                      className={styles.select}
                      value={formData.ram}
                      onChange={handleChange}
                    >
                      <option value="" disabled>Selecione a quantidade</option>
                      <option value="4">4 GB</option>
                      <option value="8">8 GB</option>
                      <option value="16">16 GB (Recomendado)</option>
                      <option value="32">32 GB</option>
                      <option value="64">64 GB+</option>
                    </select>
                  </div>
                </div>

                {/* Input PSU */}
                <div className={styles.inputGroup}>
                  <label className={styles.label}>Fonte (Watts)</label>
                  <div className={styles.inputWrapper}>
                    <Zap size={18} className={styles.inputIcon} />
                    <input 
                      name="psu"
                      type="number" 
                      placeholder="Ex: 600" 
                      className={styles.input}
                      value={formData.psu}
                      onChange={handleChange}
                    />
                  </div>
                </div>
              </div>
            </div>

          </div>

          {/* Botão Final */}
          <div className={styles.submitArea}>
            <button type="submit" className={styles.submitButton}>
              <Search size={20} />
              Calcular Gargalo
            </button>
            <p className={styles.disclaimer}>
              Utilizamos IA para analisar benchmarks reais.
            </p>
          </div>

        </form>
      </div>

      {/* TUTORIAL */}
      <section className={styles.tutorialSection}>
        <h2>Como funciona?</h2>
        {/* Adicione seus ícones ou texto de tutorial aqui */}
      </section>

    </div>
  );
}