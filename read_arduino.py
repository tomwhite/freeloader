import serial

ser = serial.Serial('/dev/cu.usbmodem1411', 9600)
#while True:
#  print ser.readline()

def read_serial():
  while True:
    yield ser.readline()

for value in read_serial():
  print value

# TODO: https://stackoverflow.com/questions/17553543/pyserial-non-blocking-read-loop
