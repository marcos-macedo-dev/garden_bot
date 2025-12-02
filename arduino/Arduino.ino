#include <DHT.h> 

#define HIGROMETRO A0 
#define DHTPIN 5      
#define DHTTYPE DHT22 
#define RELE 7        

DHT dht(DHTPIN, DHTTYPE);

// --- VARIÁVEIS DE ESTADO ---
int umidadeSoloAnt = -1;
float temperaturaAnt = -1.0;

void setup()
{
  Serial.begin(9600);
  dht.begin();              
  pinMode(RELE, OUTPUT);    
  digitalWrite(RELE, HIGH); // Começa desligado
}

void loop()
{
  // --- LÓGICA DE COMANDOS SERIAIS (MAIOR PRIORIDADE) ---
  if (Serial.available() > 0)
  {
    String command = Serial.readStringUntil('\n');
    command.trim();

    if (command == "RELAY_ON")
    {
      digitalWrite(RELE, LOW);
      Serial.println("Bomba LIGADA (Manual)");
    }
    else if (command == "RELAY_OFF")
    {
      digitalWrite(RELE, HIGH);
      Serial.println("Bomba DESLIGADA (Manual)");
    }
  }

  // --- LEITURAS DOS SENSORES ---
  int leitura = analogRead(HIGROMETRO);                    
  int umidadePercentual = map(leitura, 1023, 300, 0, 100); 
  umidadePercentual = constrain(umidadePercentual, 0, 100);
  float temperatura = dht.readTemperature();

  if (isnan(temperatura))
  {
    // Opcional: lidar com erro de leitura do sensor aqui
  }
  else
  {
    // Exibe somente quando mudar (sensor solo)
    if (umidadePercentual != umidadeSoloAnt)
    {
      Serial.print("Umidade do solo: ");
      Serial.print(umidadePercentual);
      Serial.println("%");
      umidadeSoloAnt = umidadePercentual;
    }

    // Exibe somente quando mudar (temperatura)
    if (temperatura != temperaturaAnt)
    {
      Serial.print("Temperatura: ");
      Serial.print(temperatura, 1); // Uma casa decimal
      Serial.println("°C");
      temperaturaAnt = temperatura;
    }
  }

  delay(250); 
}
