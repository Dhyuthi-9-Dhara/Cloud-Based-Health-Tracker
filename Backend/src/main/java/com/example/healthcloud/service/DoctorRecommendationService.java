package com.example.healthcloud.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.healthcloud.entity.Role;
import com.example.healthcloud.entity.Specialization;
import com.example.healthcloud.entity.User;
import com.example.healthcloud.repository.UserRepository;

@Service
public class DoctorRecommendationService {

    @Autowired
    private UserRepository userRepository;

    public User recommendDoctor(String symptoms) {

        // If no symptoms are provided,
        // recommend a General Physician
        if (symptoms == null || symptoms.isBlank()) {
            return getGeneralPhysician();
        }

        String text = symptoms.toLowerCase();

        Specialization specialization;

        // =====================================================
        // CARDIOLOGIST
        // =====================================================
        if (text.contains("chest pain")
                || text.contains("heart pain")
                || text.contains("heart problem")
                || text.contains("palpitation")
                || text.contains("high blood pressure")
                || text.contains("low blood pressure")
                || text.contains("blood pressure")) {

            specialization = Specialization.CARDIOLOGIST;
        }

        // =====================================================
        // DERMATOLOGIST
        // =====================================================
        else if (text.contains("skin")
                || text.contains("rash")
                || text.contains("itching")
                || text.contains("acne")
                || text.contains("pimples")
                || text.contains("eczema")
                || text.contains("skin allergy")) {

            specialization = Specialization.DERMATOLOGIST;
        }

        // =====================================================
        // PEDIATRICIAN
        // =====================================================
        else if (text.contains("child")
                || text.contains("baby")
                || text.contains("infant")
                || text.contains("pediatric")
                || text.contains("kid fever")
                || text.contains("child fever")) {

            specialization = Specialization.PEDIATRICIAN;
        }

        // =====================================================
        // ORTHOPEDIC
        // =====================================================
        else if (text.contains("bone")
                || text.contains("joint")
                || text.contains("fracture")
                || text.contains("back pain")
                || text.contains("knee pain")
                || text.contains("shoulder pain")
                || text.contains("muscle pain")
                || text.contains("arthritis")) {

            specialization = Specialization.ORTHOPEDIC;
        }

        // =====================================================
        // NEUROLOGIST
        // =====================================================
        else if (text.contains("headache")
                || text.contains("migraine")
                || text.contains("dizziness")
                || text.contains("seizure")
                || text.contains("memory loss")
                || text.contains("numbness")
                || text.contains("nerve problem")) {

            specialization = Specialization.NEUROLOGIST;
        }

        // =====================================================
        // ENT SPECIALIST
        // =====================================================
        else if (text.contains("ear pain")
                || text.contains("hearing problem")
                || text.contains("sore throat")
                || text.contains("throat pain")
                || text.contains("tonsil")
                || text.contains("sinus")
                || text.contains("ear infection")) {

            specialization = Specialization.ENT_SPECIALIST;
        }

        // =====================================================
        // OPHTHALMOLOGIST
        // =====================================================
        else if (text.contains("eye pain")
                || text.contains("eye problem")
                || text.contains("blurred vision")
                || text.contains("vision problem")
                || text.contains("red eyes")
                || text.contains("cataract")
                || text.contains("eye infection")) {

            specialization = Specialization.OPHTHALMOLOGIST;
        }

        // =====================================================
        // PSYCHIATRIST
        // =====================================================
        else if (text.contains("depression")
                || text.contains("anxiety")
                || text.contains("stress")
                || text.contains("panic attack")
                || text.contains("mental health")
                || text.contains("insomnia")
                || text.contains("sleep problem")) {

            specialization = Specialization.PSYCHIATRIST;
        }

        // =====================================================
        // ENDOCRINOLOGIST
        // =====================================================
        else if (text.contains("thyroid")
                || text.contains("hormone")
                || text.contains("diabetes")
                || text.contains("blood sugar")
                || text.contains("sugar level")
                || text.contains("insulin")) {

            specialization = Specialization.ENDOCRINOLOGIST;
        }

        // =====================================================
        // GASTROENTEROLOGIST
        // =====================================================
        else if (text.contains("stomach pain")
                || text.contains("gastric")
                || text.contains("digestion")
                || text.contains("acid reflux")
                || text.contains("acidity")
                || text.contains("constipation")
                || text.contains("diarrhea")
                || text.contains("vomiting")) {

            specialization = Specialization.GASTROENTEROLOGIST;
        }

        // =====================================================
        // PULMONOLOGIST
        // =====================================================
        else if (text.contains("breathing problem")
                || text.contains("breathlessness")
                || text.contains("shortness of breath")
                || text.contains("asthma")
                || text.contains("lung")
                || text.contains("persistent cough")
                || text.contains("chronic cough")) {

            specialization = Specialization.PULMONOLOGIST;
        }

        // =====================================================
        // NEPHROLOGIST
        // =====================================================
        else if (text.contains("kidney")
                || text.contains("kidney pain")
                || text.contains("kidney stone")
                || text.contains("renal")
                || text.contains("urine protein")) {

            specialization = Specialization.NEPHROLOGIST;
        }

        // =====================================================
        // UROLOGIST
        // =====================================================
        else if (text.contains("urination problem")
                || text.contains("urine problem")
                || text.contains("urinary")
                || text.contains("bladder")
                || text.contains("prostate")) {

            specialization = Specialization.UROLOGIST;
        }

        // =====================================================
        // GYNECOLOGIST
        // =====================================================
        else if (text.contains("pregnancy")
                || text.contains("pregnant")
                || text.contains("period problem")
                || text.contains("menstrual")
                || text.contains("menstruation")
                || text.contains("ovary")
                || text.contains("pcos")) {

            specialization = Specialization.GYNECOLOGIST;
        }

        // =====================================================
        // GENERAL PHYSICIAN
        // =====================================================
        else {

            specialization = Specialization.GENERAL_PHYSICIAN;
        }

        // Find doctors matching the recommended specialization
        List<User> doctors = userRepository.findByRoleAndSpecialization(
                Role.DOCTOR,
                specialization);

        // Return the first available doctor
        if (!doctors.isEmpty()) {
            return doctors.get(0);
        }

        // If no specialist is registered,
        // fall back to General Physician
        return getGeneralPhysician();
    }

    // =========================================================
    // GENERAL PHYSICIAN FALLBACK
    // =========================================================

    private User getGeneralPhysician() {

        List<User> doctors = userRepository.findByRoleAndSpecialization(
                Role.DOCTOR,
                Specialization.GENERAL_PHYSICIAN);

        return doctors.isEmpty() ? null : doctors.get(0);
    }
}