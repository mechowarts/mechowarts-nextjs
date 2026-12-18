ALTER TABLE "teachers" ADD COLUMN "ruet_profile" text;
--> statement-breakpoint
-- RUET teacher_list matches, restricted to the imported names.
UPDATE teachers AS t SET ruet_profile = m.profile
FROM (VALUES
('MFA','Md. Firoj Ali','https://www.ruet.ac.bd/mfa_mte'),
('ZT','Dr. Zinat Tasneem','https://www.ruet.ac.bd/tasneemzinat'),
('MRI','Md. Robiul Islam','https://www.ruet.ac.bd/robiulislamme07'),
('DKS','Dr. Dip Kumar Saha','https://www.ruet.ac.bd/dip07me'),
('SI','Sumaya Ishrat Moyeen','https://www.ruet.ac.bd/sumayaishrat'),
('MHA','Md. Hafiz Ahamed','https://www.ruet.ac.bd/hafiz'),
('FRB','Faisal Rahman Badal','https://www.ruet.ac.bd/faisalrahman'),
('SHA','Sarafat Hussain Abhi','https://www.ruet.ac.bd/sarafatrueteee'),
('SKS','Subrata Kumar Sarker','https://www.ruet.ac.bd/skshuvo138008'),
('PD','Prangon Das','https://www.ruet.ac.bd/prangon'),
('MSH','Md. Sakib Hassan Chowdhury','https://www.ruet.ac.bd/sakib'),
('SM','Safwat Mukarrama Choudhury','https://www.ruet.ac.bd/safwatshifa'),
('MZH','Md. Zunaid Hossen','https://www.ruet.ac.bd/zunaid'),
('MMA','Md. Meraj Ahmed','https://www.ruet.ac.bd/meraj159'),
('MRZ','Prof. Dr. Md. Rokunuzzaman','https://www.ruet.ac.bd/rzaman'),
('AKZ','Prof. Dr. Md. Abdul Kader Zilani','https://www.ruet.ac.bd/zilani03'),
('MEH','Prof. Dr. Emdadul Hoque','https://www.ruet.ac.bd/mehoque'),
('MKH','Prof. Dr. Mohammad Kamrul Hasan','https://www.ruet.ac.bd/mkh2502'),
('MUH','Prof. Dr. Mohammad U. H. Joardder','https://www.ruet.ac.bd/muhjoardder'),
('MA','Prof. Dr. Md. Asadujjaman','https://www.ruet.ac.bd/Asadujjaman'),
('AMP','Abdul Mojid Parvej','https://www.ruet.ac.bd/parvej'),
('AH','Ahsan Habib','https://www.ruet.ac.bd/habibedru'),
('HHH','Md. Hasibul Hasan Himel','https://www.ruet.ac.bd/hasibulhasan1602013'),
('MRA','Md. Rasel Ahmed','https://www.ruet.ac.bd/raselahmedruet13'),
('MR','Mohammad Raihan','https://www.ruet.ac.bd/mohammad')
) AS m(code, full_name, profile)
WHERE t.name = m.code AND t.full_name = m.full_name AND t.ruet_profile IS NULL;
